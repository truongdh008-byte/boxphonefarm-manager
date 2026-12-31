(function(){
  const $=id=>document.getElementById(id);
  const USERS_KEY="bpf_demo_users_v1",SESSION_KEY="bpf_demo_session_v1";
  let mode="login";
  function users(){try{const x=JSON.parse(localStorage.getItem(USERS_KEY)||"[]");return Array.isArray(x)?x:[]}catch{return []}}
  function message(s){$("authMessage").textContent=s;}
  function setMode(next){
    mode=next;
    $("authTitle").textContent=mode==="login"?"Đăng nhập BOX PHONE FARM":"Đăng ký tài khoản BOX PHONE FARM";
    $("authSubmit").textContent=mode==="login"?"Đăng nhập":"Đăng ký";
    $("authToggle").textContent=mode==="login"?"Tạo tài khoản":"Quay lại đăng nhập";
    $("authPassword").autocomplete=mode==="login"?"current-password":"new-password";
    $("authPassword").value="";
    message(mode==="register"?"Tạo tài khoản demo bằng email và mật khẩu.":"");
  }
  function showSession(user){
    document.body.classList.toggle("authenticated",!!user);
    $("authLogout").classList.toggle("hidden",!user);
    $("authUser").textContent=user?(user.email||"Đã đăng nhập"):"";
    if(user){$("authScreen").setAttribute("aria-hidden","true");$("authUser").title="Phiên đăng nhập demo";}
    else $("authScreen").removeAttribute("aria-hidden");
  }
  function currentUser(){
    try{const email=localStorage.getItem(SESSION_KEY);return email?users().find(u=>u.email===email)||null:null}catch{return null}
  }
  $("authToggle").addEventListener("click",()=>setMode(mode==="login"?"register":"login"));
  $("authForm").addEventListener("submit",e=>{
    e.preventDefault();
    const email=$("authEmail").value.trim().toLowerCase(),password=$("authPassword").value;
    if(password.length<8){message("Mật khẩu cần ít nhất 8 ký tự.");return;}
    const list=users(),existing=list.find(u=>u.email===email);
    if(mode==="register"){
      if(existing){message("Email này đã được đăng ký. Hãy đăng nhập.");return;}
      list.push({email,password,createdAt:new Date().toISOString()});
      localStorage.setItem(USERS_KEY,JSON.stringify(list));
      localStorage.setItem(SESSION_KEY,email);
      showSession({email});
      message("Đăng ký demo thành công! Đang mở bảng điều khiển.");
    }else{
      if(!existing||existing.password!==password){message("Email hoặc mật khẩu không đúng.");return;}
      localStorage.setItem(SESSION_KEY,email);
      showSession(existing);
      message("Đăng nhập demo thành công.");
    }
  });
  $("authReset").addEventListener("click",()=>{
    message("Bản demo chưa hỗ trợ gửi email đặt lại mật khẩu. Hãy đăng ký tài khoản demo mới bằng email khác hoặc xoá dữ liệu website để làm lại.");
  });
  $("authLogout").addEventListener("click",()=>{
    localStorage.removeItem(SESSION_KEY);showSession(null);setMode("login");message("Đã đăng xuất khỏi bản demo.");
  });
  showSession(currentUser());
})();