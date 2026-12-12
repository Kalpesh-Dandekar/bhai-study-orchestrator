import "server-only";import {z}from"zod";import{apiError,ok}from"@backend/utils/api-response";import{executeConfirmedAction}from"@backend/services/action-service";
const requestSchema=z.object({studentId:z.string().min(1),action:z.unknown()});
export async function handleExecuteAction(request:Request){try{const input=requestSchema.parse(await request.json());return ok(await executeConfirmedAction(input.studentId,input.action));}catch(error){return apiError(error);}}
