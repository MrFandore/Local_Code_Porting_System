const sysTheme=matchMedia('(prefers-color-scheme:light)');
let pref='system';
try{pref=localStorage.getItem('portkit-theme')||'system'}catch{pref='system'}
document.body.classList.toggle('light',pref==='light'||pref==='system'&&sysTheme.matches);
