// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Knex } from 'knex'

declare module 'knex/types/tables' {
  export interface Tables {
    users: {
      user_id: string
      username: string
      created_at: string
      session_id?: string
    }
    meals: {
      meal_id: string
      user_id: string
      name: string
      description: string
      meal_date: string
      within_diet: boolean
      created_at: string
      updated_at: string
    }
  }
}
