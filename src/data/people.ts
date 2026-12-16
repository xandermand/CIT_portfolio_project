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

export async function listPeople(
    limit:number, offset:number, sorting: string="rating"):Promise<Person[]>{
        const {rows} = await pool.query<Person>(
            `SELECT name_basic.nconst, primaryname AS "name",
            birthyear, deathyear, rating, ARRAY_AGG(profession) as "professions"
            FROM name_basic, name_profession
            WHERE name_basic.nconst=name_profession.nconst
            GROUP BY name_basic.nconst
            ORDER BY name_basic.$3 LIMIT $1 OFFSET $2`,
            [limit, offset, sorting]);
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
            `SELECT name_knownfor.tconst, title_basic.primarytitle, title_basic.poster
            FROM name_knownfor, title_basic
            WHERE nconst = $1 AND name_knownfor.tconst = title_basic.tconst
            ORDER BY title_basic.primarytitle LIMIT $2 OFFSET $3`, [nconst, limit, offset]);
            return rows
}