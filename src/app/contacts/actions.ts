'use server';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/server/db/client';
import { jcrcIndividuals, jcrcInstitutions, jcrcAffiliations } from '@/server/db/schema';
import { requireCaseActor, uuidPattern } from '../cases/access';
export async function saveContact(form: FormData) {
  await requireCaseActor();
  const value = (key:string,max=300) => { const v=form.get(key); if(v===null)return ''; if(typeof v!=='string'||v.length>max)throw new Error('Invalid contact input'); return v.trim(); };
  const kind=value('kind'), id=value('id'), name=value('name');
  if(!name || (id&&!uuidPattern.test(id)) || !['individual','institution'].includes(kind)) throw new Error('Invalid contact input');
  const saved=await getDb().transaction(async tx=>{
    if(kind==='individual') {
      const fields={name,email:value('email')||null,phone:value('phone')||null,position:value('position')||null};
      const [row]=id?await tx.update(jcrcIndividuals).set(fields).where(eq(jcrcIndividuals.id,id)).returning():await tx.insert(jcrcIndividuals).values(fields).returning();
      if(!row)throw new Error('Contact unavailable');
      const institutionId=value('institution');
      if(institutionId){if(!uuidPattern.test(institutionId))throw new Error('Invalid institution'); await tx.insert(jcrcAffiliations).values({individualId:row.id,institutionId,role:value('role')||null}).onConflictDoUpdate({target:[jcrcAffiliations.individualId,jcrcAffiliations.institutionId],set:{role:value('role')||null}});}
      return row.id;
    }
    const fields={name,type:value('type')||null,location:value('location')||null};
    const [row]=id?await tx.update(jcrcInstitutions).set(fields).where(eq(jcrcInstitutions.id,id)).returning():await tx.insert(jcrcInstitutions).values(fields).returning();
    if(!row)throw new Error('Institution unavailable'); return row.id;
  });
  revalidatePath('/contacts'); revalidatePath('/cases'); redirect(`/contacts?kind=${kind}&id=${saved}`);
}
