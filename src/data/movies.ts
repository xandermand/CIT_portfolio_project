import {pool} from '../db.js'
import { PersonDbo } from './people.js';

export interface Movie {
    tconst: string; title: string;
    titleType: string; released: string;
    poster: string; rating: number;
    runtimeminutes: number; plot:string;
    boxoffice: string; language: string;
    numvotes: number; episodes: string[];
}

export interface MovieDbo {
    tconst: string, title: string, poster: string
}

export async function findMovie(
    tconst:string): Promise<Movie|undefined>{
        const {rows} = await pool.query<Movie>(
            `${SELECT_MOVIE} AND title_basic.tconst = $1 ${GROUP_BY}`, [tconst]);
        return rows[0];
    }

export async function listMovies(
    limit: number, offset: number): Promise<Movie[]> {
        const {rows } = await pool.query<Movie>(
            `${SELECT_MOVIE} ORDER BY title_rating.rating DESC limit $1 OFFSET $2 ${GROUP_BY}`,
            [limit, offset]);
            return rows
    }


export async function listPeople(
    tconst:string, limit: number, offset:number): Promise<PersonDbo[]>{
        const {rows} = await pool.query<PersonDbo>(
            `SELECT name_knownfor.nconst, name_basic.primaryname
            FROM name_knownfor, name_basic
            WHERE name_knownfor.tconst = $1 AND name_knownfor.nconst = name_basic.nconst
            LIMIT $2 OFFSET $3`, [tconst,limit,offset]);
            return rows
    }
const SELECT_MOVIE = `
    SELECT title_basic.tconst, primarytitle AS "title", titletype AS "titleType", 
    released, poster, rating, runtimeminutes, plot, boxoffice, language, numvotes,
    ARRAY_AGG(title_episodes.tconst) as "episodes"
    FROM title_basic, title_rating, title_episodes
    WHERE title_basic.tconst = title_rating.tconst AND critic = 'Internet Movie Database'
    AND title_basic.tconst = title_episodes.parenttconst
    `;
const GROUP_BY =`
    GROUP BY title_episodes.parenttconst, title_basic.tconst, title_rating.rating, title_rating.numvotes`;

