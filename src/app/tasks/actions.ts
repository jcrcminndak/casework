'use server';
import { and, eq, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/server/db/client';
import { jcrcTasks, users } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from '../cases/access';
export async function createTask(form: FormData) {
 const actor=await requireCaseActor(); const db=getDb();
 const title=form.get('title'), description=form.get('description'), assignedUserId=form.get('assignedUserId'), priority=form.get('priority'), dueDate=form.get('dueDate');
 if(typeof title!=='string'||!title.trim()||title.length>200||typeof description!=='string'||description.length>20000||typeof assignedUserId!=='string'||!uuidPattern.test(assignedUserId)||typeof priority!=='string'||!['low','normal','high'].includes(priority)||typeof dueDate!=='string') throw new Error('Invalid task');
 if(dueDate && (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)||!Number.isFinite(Date.parse(dueDate))||new Date(dueDate).toISOString().slice(0,10)!==dueDate)) throw new Error('Invalid due date');
 const [staff]=await db.select({id:users.id}).from(users).where(and(eq(users.id,assignedUserId),eq(users.active,true),inArray(users.role,['owner','clergy'])));
 if(!staff) throw new Error('Invalid assignee');
 const link=(key:string)=>{const v=form.get(key); if(v===null||v==='') return null; if(typeof v!=='string'||!uuidPattern.test(v)) throw new Error('Invalid related record'); return v;};
 await db.insert(jcrcTasks).values({title:title.trim(),description:description.trim()||null,assignedUserId,createdBy:actor.id,priority,dueDate:dueDate||null,caseId:link('caseId'),individualId:link('individualId'),institutionId:link('institutionId')});
 revalidatePath('/');
 revalidatePath('/tasks');
 revalidatePath('/cases');
 revalidatePath('/contacts');
}
export async function toggleTask(form:FormData){
 const actor=await requireCaseActor(); const id=form.get('id'), complete=form.get('complete');
 if(typeof id!=='string'||!uuidPattern.test(id)||!['yes','no'].includes(String(complete))) throw new Error('Invalid task');
 await getDb().update(jcrcTasks).set({completedAt:complete==='yes'?new Date():null,completedBy:complete==='yes'?actor.id:null,updatedAt:new Date()}).where(eq(jcrcTasks.id,id));
 revalidatePath('/');
 revalidatePath('/tasks');
 revalidatePath('/cases');
 revalidatePath('/contacts');
}
