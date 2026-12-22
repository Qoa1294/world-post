import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function db(){
 const raw=new DatabaseSync(':memory:');raw.exec(readFileSync('drizzle/0000_post.sql','utf8'));
 return {prepare(s){return {bind(...args){let stmt=raw.prepare(s);return {first:async()=>stmt.get(...args),run:async()=>({meta:stmt.run(...args)})}}}}}
}
