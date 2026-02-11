import type { Knex } from 'knex'

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.uuid('user_id').primary()
    table.uuid('session_id').index()
    table.text('username').notNullable()
    table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable()
  })

  await knex.schema.createTable('meals', (table) => {
    table.uuid('meal_id').primary()
    table.uuid('user_id').primary()
    table.text('name').notNullable()
    table.text('description').notNullable()
    table.timestamp('meal_date').notNullable()
    table.boolean('within_diet').notNullable()
    table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable()
    table.timestamp('updated_at').defaultTo(knex.fn.now()).notNullable()
    table.foreign('user_id').references('user_id').inTable('users')
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('meals')
  await knex.schema.dropTable('users')
}
