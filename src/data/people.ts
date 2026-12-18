import { pool } from "../db.js"
import { MovieDbo } from "./movies.js";

export interface Person{
    nconst: string, name: string,
    birthyear: number, deathyear: number, rating: number
    professions: string[];
}

export interface PersonDbo{
    nconst: string, name: string
}

export type PeopleOrder=
    | 'name'
    | 'birtyear'
    | 'rating';

export async function listPeople(
    limit:number, offset:number, orderBy:PeopleOrder='rating'):Promise<Person[]>{
        const orderOptions: Record<PeopleOrder, string>={
            name: 'name_basic.primaryname ASC',
            birtyear: 'name_basic.birthyear DESC',
            rating: 'name_basic.rating DESC'
        }
        const {rows} = await pool.query<Person>(
            `SELECT name_basic.nconst, primaryname AS "name",
            birthyear, deathyear, rating, ARRAY_AGG(profession) as "professions"
            FROM name_basic, name_profession
            WHERE name_basic.nconst=name_profession.nconst
            GROUP BY name_basic.nconst
            ORDER BY ${orderOptions[orderBy]}
            LIMIT $1 OFFSET $2`,
            [limit, offset]);
            return rows
    }

export async function findPerson(
    nconst:string):Promise<Person|undefined>{
        const {rows} =await pool.query<Person>(
            `SELECT name_basic.nconst, primaryname AS "name", 
            birthyear, deathyear, rating, ARRAY_AGG(profession) as "professions"
            FROM name_basic, name_profession
            WHERE name_basic.nconst = $1 AND name_basic.nconst=name_profession.nconst
            GROUP BY name_basic.nconst`, [nconst]);
            return rows[0]
    }
export async function listKnownfor(
    nconst:string, limit:number, offset:number):Promise<MovieDbo[]>{
        const {rows} = await await pool.query<MovieDbo>(
            `SELECT name_knownfor.tconst, title_basic.primarytitle AS "title", title_basic.poster
            FROM name_knownfor, title_basic
            WHERE nconst = $1 AND name_knownfor.tconst = title_basic.tconst
            ORDER BY title_basic.primarytitle DESC LIMIT $2 OFFSET $3`, [nconst, limit, offset]);
            return rows
}