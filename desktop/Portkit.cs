using System;
using System.Text;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Reflection;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

sealed class Portkit : Form {
    readonly WebView2 view=new WebView2{Dock=DockStyle.Fill,AllowExternalDrop=false};
    readonly string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Portkit");
    ConsoleSession shell;
    int generation;
    bool ready;
    [STAThread] static void Main(){
        Application.EnableVisualStyles();
        Application.Run(new Portkit());
    }
    public Portkit(){
        Text="Portkit";Width=1360;Height=910;MinimumSize=new Size(620,500);
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;BackColor=Color.FromArgb(34,37,41);
        Controls.Add(view);
        FormClosing+=(s,e)=>{ready=false;Disconnect();};
        Shown+=Init;

    }
    void Disconnect(){
        generation++;
        if(shell!=null){shell.Dispose();shell=null;}
    }
    void UI(Action act){
        try{if(ready&&IsHandleCreated)BeginInvoke(act);}catch(InvalidOperationException){}
    }
    void Post(string value){
        if(ready)view.CoreWebView2.PostWebMessageAsString(value);
    }
    async void Api(string message){
        string[] parts=message.Split(new[]{':'},3);
        int id;
        if(parts.Length!=3||!int.TryParse(parts[1],out id))return;
        string prefix="api:"+id+":";
        try{
            bool post=parts[2].Length>0;
            string origin="http://127.0.0.1:8765";
            var req=(System.Net.HttpWebRequest)System.Net.WebRequest.Create(origin+(post?"/stream":"/config"));
            req.Proxy=null;
            req.AllowAutoRedirect=false;
            req.ReadWriteTimeout=650000;
            if(post){
                req.Method="POST";req.ContentType="application/json";
                req.Headers["Origin"]=origin;
                byte[] bytes=Encoding.UTF8.GetBytes(parts[2]);
                req.ContentLength=bytes.Length;
                using(var stream=await req.GetRequestStreamAsync())await stream.WriteAsync(bytes,0,bytes.Length);
            }
            using(var response=await req.GetResponseAsync())
            using(var reader=new StreamReader(response.GetResponseStream(),Encoding.UTF8)){
                string line;
                while((line=await reader.ReadLineAsync())!=null)Post(prefix+"line:"+line);
                Post(prefix+"end");
            }
        }catch(Exception){Post(prefix+"fail");}
    }
    void Message(object sender,CoreWebView2WebMessageReceivedEventArgs args){
        if(!ready||args.Source!="about:blank")return;
        try{
            var msg=args.TryGetWebMessageAsString();
            if(msg==null||msg.Length>1048576)return;
            if(msg.StartsWith("api:")){Api(msg);return;}
            if(msg.StartsWith("theme:")){
                string theme=msg.Substring(6);
                if(theme=="light"||theme=="dark"||theme=="system")File.WriteAllText(Path.Combine(profile,"theme.txt"),theme);
            }else if(msg=="close"){Disconnect();Post("closed");}
            else if(msg.StartsWith("write:")&&shell!=null)shell.Send(msg.Substring(6));
            else if(msg.StartsWith("start:")||msg.StartsWith("size:")){
                string[] parts=msg.Split(':');
                int w=int.Parse(parts[1]),h=int.Parse(parts[2]);
                if(shell==null&&parts[0]=="start"){
                    int id=++generation;
                    shell=new ConsoleSession(w,h,
                        data=>UI(()=>{if(generation==id)Post("data:"+data);}),
                        ()=>UI(()=>{if(generation==id){Disconnect();Post("closed");}}));
                    Post("started");
                }else if(shell!=null)shell.Resize(w,h);
            }
        }catch(Exception ex){Post("error:"+ex.Message);}
    }
    async void Init(object sender,EventArgs e){
        try{
            Directory.CreateDirectory(profile);
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(profile,"WebView"));
            await view.EnsureCoreWebView2Async(env);
            var core=view.CoreWebView2;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.IsStatusBarEnabled=false;
            core.NewWindowRequested+=(s,a)=>a.Handled=true;
            core.PermissionRequested+=(s,a)=>a.State=CoreWebView2PermissionState.Deny;
            bool initial=true;
            core.NavigationStarting+=(s,a)=>{a.Cancel=!initial;initial=false;};
            core.WebMessageReceived+=Message;
            core.ContentLoading+=(s,a)=>{ready=!a.IsErrorPage && core.Source=="about:blank";};
            core.NavigationCompleted+=(s,a)=>{ready=a.IsSuccess&&core.Source=="about:blank";};
            core.ProcessFailed+=(s,a)=>{ready=false;Disconnect();};
            string html;
            using(var reader=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("app"),Encoding.UTF8))html=reader.ReadToEnd();
            var path=Path.Combine(profile,"theme.txt");
            var pref=File.Exists(path)?File.ReadAllText(path):"system";
            if(pref!="dark"&&pref!="light")pref="system";
            core.NavigateToString(html.Replace("__NATIVE_PREF__",pref));

        }catch(Exception ex){
            MessageBox.Show(ex.Message,"Portkit");

            Close();
        }
    }
}
