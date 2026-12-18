import {pool} from '../db.js'
import { PersonDbo } from './people.js';

export interface Movie {
    tconst: string; title: string;
    titleType: string; released: string;
    poster: string; rating: number;
    runtimeminutes: number; plot:string;
    boxoffice: string; language: string;
    numvotes: number;
}

export interface MovieDbo {
    tconst: string, title: string, poster: string
}

export interface MovieEpisodeDbo{
    tconst: string, title: string, poster: string
    season: number, episode: number
}

export type MovieOrder=
    | 'rating'
    | 'release'
    | 'numvotes';

export async function findMovie(
    tconst:string): Promise<Movie|undefined>{
        const {rows} = await pool.query<Movie>(
            `${SELECT_MOVIE} AND title_basic.tconst = $1`, [tconst]);
        return rows[0];
    }

export async function listMovies(
    limit: number, offset: number, orderBy: MovieOrder='rating'): Promise<Movie[]> {
        const orderOptions: Record<MovieOrder, string>={
            rating: 'rating DESC',
            release: 'title_basic.released DESC NULLS LAST',
            numvotes: 'numvotes DESC NULLS LAST'
        }
        const {rows } = await pool.query<Movie>(
            `${SELECT_MOVIE} ORDER BY ${orderOptions[orderBy]} limit $1 OFFSET $2`,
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

export async function listEpisodes(
    tconst:string, limit:number, offset:number): Promise<MovieEpisodeDbo[]> {
        const {rows} = await pool.query<MovieEpisodeDbo>(
            `SELECT title_episodes.tconst, title_basic.primarytitle AS "title", title_basic.poster,
            title_episodes.seasonnumber AS "season", title_episodes.episodenumber AS "episode"
            FROM title_basic, title_episodes
            WHERE title_basic.tconst = title_episodes.parenttconst AND title_episodes.parenttconst = $1
            ORDER BY title_episodes.seasonnumber, title_episodes.episodenumber
            LIMIT $2 OFFSET $3`, [tconst, limit, offset]);
            return rows
}    

export async function movieSearch(
    search:string, limit:number, offset:number, orderBy:MovieOrder = 'rating'): Promise<MovieDbo[]> {
        const orderOptions: Record<MovieOrder, string>={
            rating: 'rating DESC',
            release: 'title_basic.released DESC NULLS LAST',
            numvotes: 'numvotes DESC'
        }
        
        const {rows} = await pool.query<MovieDbo>(
        `SELECT id, title, poster
        FROM weighted_search(VARIADIC $1::text[]), title_basic, title_rating
        WHERE id = title_basic.tconst AND titletype != 'tvEpisode' 
        AND id = title_rating.tconst AND title_basic.tconst = title_rating.tconst
        ORDER BY ${orderOptions[orderBy]}
        LIMIT $2 OFFSET $3`, [search.trim().split(/\s+/), limit, offset]);
        return rows
    }

const SELECT_MOVIE = `
    SELECT title_basic.tconst, primarytitle AS "title", titletype AS "titleType", 
    released, poster, rating, runtimeminutes, plot, boxoffice, language, numvotes
    FROM title_basic, title_rating
    WHERE title_basic.tconst = title_rating.tconst AND critic = 'Internet Movie Database'
    `;

