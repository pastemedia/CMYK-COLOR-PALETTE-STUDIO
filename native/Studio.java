package com.pastemedia.chroma;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.webkit.*;
import android.view.*;
import android.widget.Toast;
import android.util.Base64;
import java.io.*;
public class Studio extends Activity {
 private WebView web;
 private String pending;
 public void onCreate(Bundle state) {
  super.onCreate(state);
  web=new WebView(this);
  android.widget.FrameLayout root=new android.widget.FrameLayout(this); root.addView(web); setContentView(root);
  root.setOnApplyWindowInsetsListener((v,insets)->{
   v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
   return insets.consumeSystemWindowInsets();
  });
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
  getWindow().setStatusBarColor(0xffffffff);
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  settings.setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
  });
  web.addJavascriptInterface(this,"ChromaFiles");
  try(InputStream in=getAssets().open("Chroma.html")){
   ByteArrayOutputStream data=new ByteArrayOutputStream();
   byte[] buf=new byte[16384];
   int n;
   while((n=in.read(buf))!=-1)data.write(buf,0,n);
   web.loadDataWithBaseURL("https://chroma.invalid/",data.toString("UTF-8"),"text/html","utf-8",null);
  }catch(IOException ex){toast("Unable to open Chroma");}
 }
 private void toast(String msg){runOnUiThread(()->Toast.makeText(this,msg,Toast.LENGTH_LONG).show());}
 @JavascriptInterface public void save(String name,String data){
  runOnUiThread(()->{
   if(pending!=null)return;
   pending=data;
   String type=name.endsWith(".pdf")?"application/pdf":name.endsWith(".png")?"image/png":name.endsWith(".csv")?"text/csv":"application/octet-stream";
   try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE,name),7);}
   catch(Exception ex){pending=null;toast("File picker unavailable");}
  });
 }
 protected void onActivityResult(int code,int result,Intent intent){
  super.onActivityResult(code,result,intent);
  if(code!=7)return;
  final String content=pending;
  pending=null;
  if(result!=RESULT_OK||intent==null)return;
  new Thread(()->{
   try(OutputStream out=getContentResolver().openOutputStream(intent.getData())){out.write(Base64.decode(content,Base64.DEFAULT));}
   catch(Exception ex){toast("Export failed. Please try again.");return;}
   toast("File saved");
  }).start();
 }
 public void onBackPressed(){web.evaluateJavascript("!!document.querySelector('dialog button[aria-label=Close]') && (document.querySelector('dialog button[aria-label=Close]').click(), true)",v->{if(!"true".equals(v))moveTaskToBack(true);});}
}
