const SUPABASE_URL="https://ijjwztisuyavzcaotats.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_E2wn0QhCJEKI7GYc3pDTKA_SmrPaM3p";
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);

async function loadDashboardUser(){
 try{
  const {data:{user},error}=await supabaseClient.auth.getUser();
  if(error||!user){window.location.href="index.html";return;}
  const name=user.user_metadata?.full_name||"Student";
  const nameEl=document.getElementById("userName");
  const avatarEl=document.querySelector(".user-avatar");
  if(nameEl)nameEl.textContent=name;
  if(avatarEl)avatarEl.textContent=name.trim().charAt(0).toUpperCase()||"U";
  await recordDailyCheckIn();
 }catch(error){console.error("Dashboard error:",error);showStreakMessage("Unable to load your daily progress right now.");}
}

// Calls the secure Supabase RPC. The database uses Asia/Kolkata calendar dates.
async function recordDailyCheckIn(){
 const messageEl=document.getElementById("streakMessage");
 const countEl=document.getElementById("streakCount");
 const unitEl=document.getElementById("streakUnit");
 try{
  const {data,error}=await supabaseClient.rpc("check_in_daily_streak");
  if(error)throw error;
  const streak=Array.isArray(data)?data[0]:data;
  if(!streak||typeof streak.current_streak!=="number")throw new Error("Unexpected daily streak response.");
  countEl.textContent=streak.current_streak;
  unitEl.textContent=streak.current_streak===1?"day":"days";
  messageEl.textContent=streak.already_checked_in
   ?"Today's check-in is complete. Come back tomorrow to keep your streak going."
   :(streak.current_streak===1?"Your first check-in is complete. Come back tomorrow to build your streak.":"Daily check-in complete. Keep showing up every day!");
 }catch(error){console.error("Daily streak error:",error);countEl.textContent="—";unitEl.textContent="days";messageEl.textContent="Daily streak setup is pending. Please try again later.";}
}
function showStreakMessage(message){const el=document.getElementById("streakMessage");if(el)el.textContent=message;}

function openFeature(feature){
 const selected=String(feature).trim().toLowerCase();
 if(selected==="mock interview"){window.location.href="mock.html";return;}
 if(selected==="ai assistant"){alert("AI Assistant will be available soon.");return;}
 if(selected==="interview")alert("Interview will be available soon.");
}
window.openFeature=openFeature;
loadDashboardUser();