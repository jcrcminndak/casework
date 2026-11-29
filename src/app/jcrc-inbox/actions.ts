'use server';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/server/db/client';
import { jcrcIntakeReports, jcrcCases } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from '../cases/access';
function field(form:FormData,key:string,max:number){const v=form.get(key);if(v===null)return '';if(typeof v!=='string'||v.length>max)throw new Error('Invalid report input');return v.trim();}
export async function submitReport(form:FormData){
 const actor=await requireCaseActor();const title=field(form,'title',200),body=field(form,'body',20000);if(!title||!body)throw new Error('Title and report required');
 await getDb().insert(jcrcIntakeReports).values({title,body,reporterName:field(form,'reporterName',200)||null,reporterEmail:field(form,'reporterEmail',320)||null,reporterPhone:field(form,'reporterPhone',100)||null,submittedBy:actor.id,source:'staff'});
 revalidatePath('/jcrc-inbox');
}
export async function reviewReport(form:FormData){
 const actor=await requireCaseActor();const id=field(form,'id',36),action=field(form,'action',30),notes=field(form,'notes',20000);if(!uuidPattern.test(id)||!['under_review','archived','converted','linked'].includes(action))throw new Error('Invalid review');
 await getDb().transaction(async tx=>{
 const [report]=await tx.select().from(jcrcIntakeReports).where(eq(jcrcIntakeReports.id,id)).for('update');
 if(!report||!['new','under_review'].includes(report.status))throw new Error('Report already resolved');
 let caseId:string|null=null;
 if(action==='converted'){const [c]=await tx.insert(jcrcCases).values({title:report.title,description:report.body,status:'new',createdBy:actor.id}).returning({id:jcrcCases.id});caseId=c.id;}
 if(action==='linked'){const target=field(form,'caseId',36);if(!uuidPattern.test(target))throw new Error('Select a case');const [c]=await tx.select({id:jcrcCases.id}).from(jcrcCases).where(eq(jcrcCases.id,target));if(!c)throw new Error('Case unavailable');caseId=c.id;}
 await tx.update(jcrcIntakeReports).set({status:action,caseId,reviewNotes:notes||null,reviewedBy:actor.id,reviewedAt:new Date(),updatedAt:new Date()}).where(eq(jcrcIntakeReports.id,id));
 });revalidatePath('/jcrc-inbox');revalidatePath('/cases');revalidatePath('/');
}
