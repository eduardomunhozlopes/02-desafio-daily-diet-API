import { setupKnex } from '../database'
import { checkSessionIdExists } from '../middleware/check-session-id-exists'
import { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import z from 'zod'

export async function dietRoutes(app: FastifyInstance) {
  app.post('/user', async (request, reply) => {
    const createDailyDietUser = z.object({
      username: z.string(),
    })

    const { username } = createDailyDietUser.parse(request.body)

    let sessionId = request.cookies.sessionId

    if (!sessionId) {
      sessionId = randomUUID()

      reply.cookie('sessionId', sessionId, {
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 dias
      })
    }

    await setupKnex('users').insert({
      user_id: randomUUID(),
      username,
      session_id: sessionId,
    })

    return reply.status(201).send()
  })

  app.post(
    '/meal',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const createNewMeal = z.object({
        name: z.string(),
        description: z.string(),
        mealDate: z.string(),
        withinDiet: z.boolean(),
      })

      const { name, description, mealDate, withinDiet } = createNewMeal.parse(
        request.body,
      )

      const sessionId = request.cookies.sessionId

      const user = await setupKnex('users')
        .where({ session_id: sessionId || '' })
        .first()

      if (!user) {
        return reply
          .status(401)
          .send({ error: 'User not found for this session' })
      }

      await setupKnex('meals').insert({
        meal_id: randomUUID(),
        user_id: user.user_id,
        name,
        description,
        meal_date: mealDate,
        within_diet: withinDiet,
      })

      return reply.status(201).send()
    },
  )

  app.get(
    '/meal/list',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const { sessionId } = request.cookies

      const user = await setupKnex('users')
        .where({ session_id: sessionId || '' })
        .first()

      if (!user) {
        return reply
          .status(401)
          .send({ error: 'User not found for this session' })
      }

      const meals = await setupKnex('meals')
        .where('user_id', user.user_id)
        .select()

      return { meals }
    },
  )

  app.get(
    '/meal/:id',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const getMealParamsSchema = z.object({
        id: z.uuid(),
      })

      const { id } = getMealParamsSchema.parse(request.params)

      const { sessionId } = request.cookies

      const user = await setupKnex('users')
        .where({ session_id: sessionId || '' })
        .first()

      if (!user) {
        return reply
          .status(401)
          .send({ error: 'User not found for this session' })
      }

      const meal = await setupKnex('meals')
        .where('user_id', user.user_id)
        .andWhere('meal_id', id)
        .first()

      return { meals: meal ? [meal] : [] }
    },
  )

  app.put(
    '/meal/:id',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const updateMeal = z.object({
        name: z.string(),
        description: z.string(),
        mealDate: z.string(),
        withinDiet: z.boolean(),
      })

      const getMealParamsSchema = z.object({
        id: z.uuid(),
      })

      const { name, description, mealDate, withinDiet } = updateMeal.parse(
        request.body,
      )

      const { id } = getMealParamsSchema.parse(request.params)

      const sessionId = request.cookies.sessionId

      const user = await setupKnex('users')
        .where({ session_id: sessionId || '' })
        .first()

      if (!user) {
        return reply
          .status(401)
          .send({ error: 'User not found for this session' })
      }

      await setupKnex('meals')
        .update({
          name,
          description,
          meal_date: mealDate,
          within_diet: withinDiet,
          updated_at: setupKnex.fn.now(),
        })
        .where('meal_id', id)

      return reply.status(201).send()
    },
  )

  app.delete(
    '/meal/:id',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const getMealParamsSchema = z.object({
        id: z.uuid(),
      })

      const { id } = getMealParamsSchema.parse(request.params)

      const sessionId = request.cookies.sessionId

      const user = await setupKnex('users')
        .where({ session_id: sessionId || '' })
        .first()

      if (!user) {
        return reply
          .status(401)
          .send({ error: 'User not found for this session' })
      }

      await setupKnex('meals').delete().where('meal_id', id)

      return reply.status(204).send()
    },
  )

  app.get(
    '/meal/metrics',
    { preHandler: [checkSessionIdExists] },
    async (request, reply) => {
      const { sessionId } = request.cookies

      const user = await setupKnex('users')
        .where({ session_id: sessionId || '' })
        .first()

      if (!user) {
        return reply
          .status(401)
          .send({ error: 'User not found for this session' })
      }

      const registeredMealsRes = await setupKnex('meals')
        .where('user_id', user.user_id)
        .count('meal_id', { as: 'total' })

      const registeredMeals = Number(registeredMealsRes[0]?.total ?? 0)

      const onDietCountRes = await setupKnex('meals')
        .where('user_id', user.user_id)
        .andWhere('within_diet', true)
        .count('within_diet', { as: 'total' })

      const onDietCount = Number(onDietCountRes[0]?.total ?? 0)

      const offDietCountRes = await setupKnex('meals')
        .where('user_id', user.user_id)
        .andWhere('within_diet', false)
        .count('within_diet', { as: 'total' })

      const offDietCount = Number(offDietCountRes[0]?.total ?? 0)

      const mealsForStreak = await setupKnex('meals')
        .where('user_id', user.user_id)
        .orderBy('meal_date', 'asc')
        .select('within_diet')

      let best = 0
      let curr = 0

      for (const m of mealsForStreak) {
        if (m.within_diet) {
          curr += 1
        } else {
          if (curr > best) best = curr
          curr = 0
        }
      }

      if (curr > best) best = curr

      const bestDietMealsStreak = best

      return { registeredMeals, onDietCount, offDietCount, bestDietMealsStreak }
    },
  )
}
