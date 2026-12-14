/* 語言設定：日文（JLPT N5 → N1） */
const LANG={
 code:'ja-JP',name:'日文',title:'霍金斯日文救援隊',lsKey:'hawkins-japanese-v1',
 voices:['Kyoko','O-Ren','Hattori','Google 日本語','Nanami','Haruka','Ayumi'],
 // 點一下就唸：連續的漢字／假名片段
 wordRe:/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜]+/gu,
 joiner:'',spellLabel:'假名拼字',unit:'假名',
 spellStrip:/[^\p{Script=Hiragana}\p{Script=Katakana}ー]/gu,
 spellOK:a=>/^[ぁ-ゖァ-ヺー]{3,7}$/.test(a),
 intro:'1983 年 11 月，威爾失蹤了。用搖桿或點地面走動，走到拜爾斯家門口，從 N5 第一章開始救援。點日文片段可以聽發音。',
 news:['ウィル・バイヤーズくんは 十一月六日から ゆくえふめいです。お母さんの ジョイスさんは、家の 電気が チカチカすると 言っています。',
  'ふしぎな 光、ひみつの 研究所、町を おおう 影。ホーキンスには 日本語が 読める ヒーローが 必要です。'],
 defeated:'モンスターを たおしました！',
 allDone:'恭喜！你已走完 JLPT 最高級 N1 路線，可以去報名日本語能力試驗了！',
 weak:['N5 助詞與です／ます','N5 動詞て形','N4 可能形與意向形','N4 授受與條件','N3 被動・使役','N2 文型與敬語','N1 高階文法與讀解']};
/* J(題目, 中文, 答案, 誘答, 額外)：題目裡用半形空白切「文節」，顯示時會拿掉；
   空白切出的片段就是句子重組的方塊。 */
function J(raw,zh,ans,distract,extra){
 const sp=t=>t.replace(/[ 　]+/g,'');ans=sp(ans);distract=distract.map(sp);
 if(extra&&extra.passage)extra=Object.assign({},extra,{passage:sp(extra.passage)});
 const full=raw.replace('___',ans);
 const toks=full.replace(/[。、！？「」]/g,' ').trim().split(/\s+/);
 const say=full.replace(/\s+/g,'');
 return Object.assign({en:raw.replace(/\s+/g,''),zh,ans,opts:[ans,...distract],say,toks,
  explain:'正確答案是「'+ans+'」。完整句子：'+say+'（'+zh+'）'},extra||{});}
