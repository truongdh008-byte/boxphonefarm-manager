(function(){
  const $=id=>document.getElementById(id);
  let client=null,mode="login";
  const configured=window.BPF_SUPABASE_URL && window.BPF_SUPABASE_ANON_KEY &&
    !window.BPF_SUPABASE_URL.includes("PASTE_") && !window.BPF_SUPABASE_ANON_KEY.includes("PASTE_");
  function message(s){$("authMessage").textContent=s;}
  function setMode(next){
    mode=next;
    $("authTitle").textContent=mode==="login"?"Đăng nhập BOX PHONE FARM":"Tạo tài khoản BOX PHONE FARM";
    $("authSubmit").textContent=mode==="login"?"Đăng nhập":"Đăng ký";
    $("authToggle").textContent=mode==="login"?"Tạo tài khoản":"Quay lại đăng nhập";
    $("authPassword").autocomplete=mode==="login"?"current-password":"new-password";
    message("");
  }
  function showSession(session){
    const user=session&&session.user;
    document.body.classList.toggle("authenticated",!!user);
    $("authLogout").classList.toggle("hidden",!user);
    $("authUser").textContent=user?(user.email||"Đã đăng nhập"):"";
    if(user){
      $("authScreen").setAttribute("aria-hidden","true");
      $("authUser").title="Tài khoản đã xác thực";
    }else{
      $("authScreen").removeAttribute("aria-hidden");
    }
  }
  async function start(){
    if(!window.supabase||!configured){
      showSession(null);
      message("Chưa cấu hình Supabase. Hãy điền Project URL và publishable/anon key trong supabase-config.js, sau đó chạy SQL trong supabase/schema.sql.");
      $("authSubmit").disabled=true;
      $("authToggle").disabled=true;
      $("authReset").disabled=true;
      return;
    }
    client=window.supabase.createClient(window.BPF_SUPABASE_URL,window.BPF_SUPABASE_ANON_KEY);
    const {data:{session},error}=await client.auth.getSession();
    if(error) message(error.message);
    showSession(session);
    client.auth.onAuthStateChange((_event,newSession)=>showSession(newSession));
  }
  $("authToggle").addEventListener("click",()=>setMode(mode==="login"?"register":"login"));
  $("authForm").addEventListener("submit",async e=>{
    e.preventDefault(); if(!client)return;
    const email=$("authEmail").value.trim(),password=$("authPassword").value;
    $("authSubmit").disabled=true;message("Đang xử lý...");
    try{
      if(mode==="register"){
        const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
        if(error)throw error;
        if(data.session)showSession(data.session);
        else message("Đăng ký thành công. Hãy mở email để xác minh tài khoản trước khi đăng nhập.");
      }else{
        const {data,error}=await client.auth.signInWithPassword({email,password});
        if(error)throw error;
        showSession(data.session);message("Đăng nhập thành công.");
      }
    }catch(err){message(err.message||"Có lỗi xảy ra.");}
    finally{$("authSubmit").disabled=false;}
  });
  $("authReset").addEventListener("click",async()=>{
    if(!client)return;
    const email=$("authEmail").value.trim();
    if(!email){message("Nhập email trước để nhận liên kết đặt lại mật khẩu.");return;}
    try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;message("Đã gửi liên kết đặt lại mật khẩu. Kiểm tra hộp thư email.");}
    catch(err){message(err.message||"Không gửi được email.");}
  });
  $("authLogout").addEventListener("click",async()=>{
    if(!client)return;const {error}=await client.auth.signOut();
    if(error)message(error.message);else message("Đã đăng xuất.");
  });
  start();
})();