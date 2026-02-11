import { it, beforeAll, afterAll, describe, expect, beforeEach } from 'vitest'
import { app } from '../src/app.ts'
import request from 'supertest'
import { execSync } from 'node:child_process'

describe('Diet routes', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(() => {
    execSync('npm run knex migrate:rollback --all')
    execSync('npm run knex migrate:latest')
  })

  it('should be able to create a new user and set cookie', async () => {
    const response = await request(app.server)
      .post('/diet/user')
      .send({ username: 'test-user' })
      .expect(201)

    const cookies = response.get('Set-Cookie')
    expect(cookies).toBeDefined()
  })

  it('should be able to create, list, get, update and delete a meal', async () => {
    const createUser = await request(app.server)
      .post('/diet/user')
      .send({ username: 'meal-user' })

    const cookies = createUser.get('Set-Cookie')

    await request(app.server)
      .post('/diet/meal')
      .set('Cookie', cookies || [])
      .send({
        name: 'Almoço',
        description: 'Arroz e feijão',
        mealDate: '2026-02-11T12:30:00.000Z',
        withinDiet: true,
      })
      .expect(201)

    const list = await request(app.server)
      .get('/diet/meal/list')
      .set('Cookie', cookies || [])
      .expect(200)

    expect(list.body.meals).toHaveLength(1)
    expect(list.body.meals[0]).toEqual(
      expect.objectContaining({
        name: 'Almoço',
        description: 'Arroz e feijão',
      }),
    )

    const mealId = list.body.meals[0].meal_id

    const getResp = await request(app.server)
      .get(`/diet/meal/${mealId}`)
      .set('Cookie', cookies || [])
      .expect(200)

    expect(getResp.body.meals[0]).toEqual(
      expect.objectContaining({
        name: 'Almoço',
        description: 'Arroz e feijão',
      }),
    )

    await request(app.server)
      .put(`/diet/meal/${mealId}`)
      .set('Cookie', cookies || [])
      .send({
        name: 'Almoço atualizado',
        description: 'Peixe',
        mealDate: '2026-02-11T13:00:00.000Z',
        withinDiet: false,
      })
      .expect(201)

    const getAfterUpdate = await request(app.server)
      .get(`/diet/meal/${mealId}`)
      .set('Cookie', cookies || [])
      .expect(200)

    expect(getAfterUpdate.body.meals[0]).toEqual(
      expect.objectContaining({
        name: 'Almoço atualizado',
        description: 'Peixe',
      }),
    )

    await request(app.server)
      .delete(`/diet/meal/${mealId}`)
      .set('Cookie', cookies || [])
      .expect(204)

    const getAfterDelete = await request(app.server)
      .get(`/diet/meal/${mealId}`)
      .set('Cookie', cookies || [])
      .expect(200)

    expect(getAfterDelete.body.meals).toEqual([])
  })

  it('should return correct metrics', async () => {
    const createUser = await request(app.server)
      .post('/diet/user')
      .send({ username: 'metrics-user' })

    const cookies = createUser.get('Set-Cookie')

    const meals = [true, true, false, true]

    for (let i = 0; i < meals.length; i++) {
      await request(app.server)
        .post('/diet/meal')
        .set('Cookie', cookies || [])
        .send({
          name: `Meal ${i}`,
          description: 'desc',
          mealDate: `2026-02-1${i}T12:00:00.000Z`,
          withinDiet: meals[i],
        })
        .expect(201)
    }

    const metrics = await request(app.server)
      .get('/diet/meal/metrics')
      .set('Cookie', cookies || [])
      .expect(200)

    expect(metrics.body.registeredMeals).toBe(4)
    expect(metrics.body.onDietCount).toBe(3)
    expect(metrics.body.offDietCount).toBe(1)
    expect(metrics.body.bestDietMealsStreak).toBe(2)
  })
})
