using System;
using System.Text;
using System.Threading;
using System.IO;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Collections.Concurrent;
using Microsoft.Win32.SafeHandles;

sealed class ConsoleSession : IDisposable {
    [StructLayout(LayoutKind.Sequential)]
    struct Startup {
        public int size;
        public IntPtr reserved, desktop, title;
        public int x,y,width,height,cols,rows,attr,flags;
        public short show,count;
        public IntPtr bytes,stdin,stdout,stderr,attributes;
    }
    [StructLayout(LayoutKind.Sequential)]
    struct Info { public IntPtr process,thread; public int pid,tid; }
    const string K="kernel32.dll";
    [DllImport(K,SetLastError=true)] static extern bool CreatePipe(out SafeFileHandle read,out SafeFileHandle write,IntPtr security,int size);
    [DllImport(K)] static extern int CreatePseudoConsole(int size,SafeFileHandle input,SafeFileHandle output,int flags,out IntPtr pc);
    [DllImport(K)] static extern int ResizePseudoConsole(IntPtr pc,int size);
    [DllImport(K)] static extern void ClosePseudoConsole(IntPtr pc);
    [DllImport(K,SetLastError=true)] static extern bool InitializeProcThreadAttributeList(IntPtr list,int count,int flags,ref IntPtr size);
    [DllImport(K,SetLastError=true)] static extern bool UpdateProcThreadAttribute(IntPtr list,int flags,IntPtr attr,IntPtr val,IntPtr size,IntPtr prev,IntPtr ret);
    [DllImport(K)] static extern void DeleteProcThreadAttributeList(IntPtr list);
    [DllImport(K,SetLastError=true,CharSet=CharSet.Unicode)] static extern bool CreateProcess(string app,StringBuilder args,IntPtr pa,IntPtr ta,bool inherit,int flags,IntPtr env,string cwd,ref Startup startup,out Info info);
    [DllImport(K)] static extern bool CloseHandle(IntPtr h);
    [DllImport(K)] static extern int WaitForSingleObject(IntPtr h,int ms);

    IntPtr pc;
    FileStream input,output;
    readonly BlockingCollection<byte[]> queue=new BlockingCollection<byte[]>(256);
    static void Check(bool ok){if(!ok)throw new Win32Exception();}
    static int Size(int w,int h){return Math.Min(500,Math.Max(10,w))|(Math.Min(250,Math.Max(2,h))<<16);}
    public void Resize(int w,int h){if(pc!=IntPtr.Zero)ResizePseudoConsole(pc,Size(w,h));}
    public void Send(string data){
        if(!queue.IsAddingCompleted && !queue.TryAdd(Encoding.UTF8.GetBytes(data)))
            throw new IOException("Terminal input queue full");
    }

    public ConsoleSession(int w,int h,Action<string> receive,Action ended){
        SafeFileHandle r=null,s=null,o=null,i=null;
        IntPtr list=IntPtr.Zero,bytes=IntPtr.Zero;
        bool initialized=false;
        try {
            Check(CreatePipe(out r,out i,IntPtr.Zero,0));
            Check(CreatePipe(out o,out s,IntPtr.Zero,0));
            Marshal.ThrowExceptionForHR(CreatePseudoConsole(Size(w,h),r,s,0,out pc));
            input=new FileStream(i,FileAccess.Write,4096,false);
            output=new FileStream(o,FileAccess.Read,4096,false);
            InitializeProcThreadAttributeList(IntPtr.Zero,1,0,ref bytes);
            list=Marshal.AllocHGlobal(bytes);
            Check(InitializeProcThreadAttributeList(list,1,0,ref bytes));
            initialized=true;
            Check(UpdateProcThreadAttribute(list,0,new IntPtr(0x20016),pc,new IntPtr(IntPtr.Size),IntPtr.Zero,IntPtr.Zero));
            var startup=new Startup{size=Marshal.SizeOf(typeof(Startup)),attributes=list};
            Info info;
            string app=Path.Combine(Environment.SystemDirectory,"cmd.exe");
            Check(CreateProcess(app,new StringBuilder("cmd.exe /D"),IntPtr.Zero,IntPtr.Zero,false,0x80000,IntPtr.Zero,Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),ref startup,out info));
            CloseHandle(info.thread);
            Background(delegate {
                try {
                    using(var reader=new StreamReader(output,new UTF8Encoding(false),false,8192)){
                        char[] buffer=new char[8192]; int n;
                        while((n=reader.Read(buffer,0,buffer.Length))>0)receive(new string(buffer,0,n));
                    }
                } catch(IOException){} catch(ObjectDisposedException){}
            });
            Background(delegate {
                try {using(input)foreach(byte[] data in queue.GetConsumingEnumerable()){
                    input.Write(data,0,data.Length);input.Flush();
                }} catch(IOException){} catch(ObjectDisposedException){}
            });
            Background(delegate {
                WaitForSingleObject(info.process,-1);
                CloseHandle(info.process);
                ended();
            });
        } catch {
            Dispose();
            if(i!=null)i.Dispose(); if(o!=null)o.Dispose();
            throw;
        } finally {
            if(initialized)DeleteProcThreadAttributeList(list);
            if(list!=IntPtr.Zero)Marshal.FreeHGlobal(list);
            if(r!=null)r.Dispose(); if(s!=null)s.Dispose();
        }
    }
    static void Background(ThreadStart work){new Thread(work){IsBackground=true}.Start();}
    public void Dispose(){
        var handle=Interlocked.Exchange(ref pc,IntPtr.Zero);
        if(handle!=IntPtr.Zero){
            queue.CompleteAdding();
            new Thread(delegate(){ClosePseudoConsole(handle);}).Start();
        }
    }
}
