// Google event data comes from the recipient-protected invitation, not this bundle.
export async function createInvitationCalendarEvent(calendar,token,guard=()=>true,fetcher=fetch){
 const {calendarId,eventId,summary,location,start,end,description}=calendar||{};
 if(!/^[^\s@]+@group\.calendar\.google\.com$/.test(calendarId||'')||!/^[0-9a-v]{5,1024}$/.test(eventId||'')||!summary||!location||!description||!Number.isFinite(Date.parse(start))||!(Date.parse(end)>Date.parse(start)))throw Error('Invalid invitation calendar data');
 const root='https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(calendarId)+'/events';
 const call=async(url,method='GET',body)=>{
  if(!guard())throw Error('Account changed');
  const response=await fetcher(url,{method,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),...(body?{body:JSON.stringify(body)}:{})});
  if(!guard())throw Error('Account changed');
  return response;
 };
 const verify=async response=>{
  if(!response.ok){const e=Error('Google Calendar request failed');e.status=response.status;throw e}
  const event=await response.json();
  if(event.id!==eventId||event.status==='cancelled'||event.summary!==summary||Date.parse(event.start?.dateTime)!==Date.parse(start))throw Error('Calendar event does not match this reservation');
  return event.id;
 };
 const existing=await call(root+'/'+eventId);
 if(existing.status!==404)return verify(existing);
 const created=await call(root+'?sendUpdates=none','POST',{id:eventId,summary,location,description,start:{dateTime:start,timeZone:'America/Denver'},end:{dateTime:end,timeZone:'America/Denver'}});
 if(created.status===409)return verify(await call(root+'/'+eventId));
 return verify(created);
}
