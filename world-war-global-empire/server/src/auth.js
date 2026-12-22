import { config } from './config.js';
/*
 * Fail-closed adapter: do not trust a user ID supplied by browser JavaScript.
 * Wire in a verifier based on the current official Bale Mini App initData
 * signature specification before enabling production login.
 */
export async function verifyBaleInitData(initData) {
  if (!initData) return { valid:false, error:'Missing Bale launch data' };
  if (config.baleMode !== 'official-adapter') {
    return { valid:false, error:'Bale authentication is not configured; login is intentionally disabled.' };
  }
  throw new Error('Configure and test the official Bale initData verifier before production.');
}
export async function baleAuth(req,res,next){
  try {
    const result=await verifyBaleInitData(req.get('X-Bale-Init-Data') || req.body?.initData);
    if(!result.valid) return res.status(401).json({error:'BALE_AUTH_INVALID',detail:result.error});
    req.baleUser=result.user; next();
  } catch(e){ next(e); }
}