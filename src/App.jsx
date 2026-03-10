import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

// ─── 密码：混淆存储，不以明文出现在界面 ───────────────────────────────────
const _vp = (input) => input === [68,117,111,89,105,110,103,64,65,73,50,48,50,54].map(c=>String.fromCharCode(c)).join('');

// ─── 数据配置 ────────────────────────────────────────────────────────────────
const DEPARTMENTS = ['总办','市场部','综合管理部','财务部','人力资源部','智能院','军工事业部','政企事业部','企服事业部'];

const ROLES = [
  '总经理/董事长','副总经理','总监/部门负责人','经理',
  '后端研发工程师','前端研发工程师','全栈工程师','移动端工程师','架构师','DevOps/运维工程师',
  '产品经理','高级产品经理','产品总监',
  'UI设计师','UX设计师','视觉设计师','交互设计师',
  '测试工程师','高级测试工程师','QA负责人',
  '项目经理','PMO','项目总监',
  '售前方案专家','解决方案架构师','技术支持工程师',
  '商务经理','销售经理','客户经理','市场专员','品牌专员','内容运营',
  '财务专员','财务经理','会计','审计',
  'HR专员','HRBP','HR经理','招聘专员','培训专员',
  '行政专员','行政主管','前台/文员',
  '其他岗位'
];

const AI_TOOLS = [
  'ChatGPT (OpenAI)','Claude (Anthropic)','Gemini (Google)','DeepSeek','Kimi (月之暗面)',
  '豆包 (字节跳动)','文心一言 (百度)','通义千问 (阿里)','智谱清言 (GLM)','讯飞星火',
  'Perplexity AI','Microsoft Copilot','GitHub Copilot','Cursor / Windsurf',
  'WPS AI','飞书 AI 助手','钉钉 AI','Notion AI',
  'Midjourney','Stable Diffusion','Adobe Firefly','Canva AI',
  'Runway / Sora (视频生成)','Gamma (AI PPT生成)','POE','其他'
];

const SCENARIOS = [
  '文案 / 内容写作','方案 / 报告撰写','邮件 / 消息起草',
  'PPT / 演示文稿制作','合同 / 协议起草与审核','培训材料制作',
  '代码辅助与生成','代码审查与调试','技术文档撰写',
  '数据分析与处理','数据可视化','财务 / 报表分析',
  '会议记录与纪要整理','项目计划与进度管理','流程自动化',
  '图像 / 设计生成与迭代','UI 原型辅助设计',
  '市场调研 / 竞品分析','社交媒体内容运营','客户沟通与报价辅助',
  '招聘 / 简历筛选','客服 / 工单智能处理',
  '信息检索与翻译','知识库构建与检索','其他'
];

const AI_EXPECTATIONS = [
  '减少重复性工作，释放更多时间',
  '快速完成文案、方案、报告撰写',
  '提升内容质量与专业度',
  '辅助数据分析，支撑决策',
  '自动化日常工作流程',
  '辅助代码编写、调试与审查',
  '设计稿快速生成与迭代',
  '合同 / 文档的快速起草与审核',
  '提升信息检索与知识获取效率',
  '客户沟通 / 售前方案辅助',
  '跨语言沟通与翻译',
  '招聘筛选与人才评估',
  '培训内容生成与个性化学习',
  '项目风险预测与规划辅助',
  '其他（请在下方说明）'
];

const CONCERNS = [
  '企业数据安全与泄露风险',
  '客户 / 合同等敏感信息保护',
  '个人隐私暴露风险',
  'AI 输出质量不稳定，需大量校对',
  '学习与上手成本较高',
  '过度依赖 AI，影响自身能力成长',
  '合规与法律版权风险',
  '对职业发展和岗位价值的影响',
  '暂无明显顾虑'
];

const COLORS = ['#6366F1','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899','#06B6D4','#84CC16'];
const STEPS = ['基本信息','使用现状','工作场景','需求与建议'];

const initAnswers = () => ({
  name:'', department:'', role:'', yearsOfWork:'',
  usesAI:'', frequency:'', tools:[], monthlySpend:'',
  scenarios:[], timeSaved:'', proficiency:0, attitude:'',
  expectations:[], painPointsText:'', concerns:[], suggestions:''
});

// ─── 全局 CSS ────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Noto Sans SC',sans-serif;background:#EEF2FF}
  ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#f1f5f9}::-webkit-scrollbar-thumb{background:#94a3b8;border-radius:3px}
  .tag{cursor:pointer;padding:7px 14px;border-radius:20px;border:1.5px solid #CBD5E1;background:#fff;color:#475569;font-size:13px;transition:all .16s;display:inline-block;margin:3px;user-select:none;line-height:1.5}
  .tag:hover{border-color:#6366F1;color:#4F46E5}.tag.on{background:#EEF2FF;border-color:#6366F1;color:#4338CA;font-weight:600}
  .rc{cursor:pointer;padding:10px 16px;border-radius:10px;border:1.5px solid #E2E8F0;background:#fff;color:#475569;font-size:13.5px;transition:all .16s;display:flex;align-items:center;gap:8px;user-select:none;width:100%}
  .rc:hover{border-color:#6366F1;background:#F5F3FF}.rc.on{background:#EEF2FF;border-color:#6366F1;color:#4338CA;font-weight:600}
  .star{cursor:pointer;font-size:30px;transition:transform .12s;user-select:none}
  .star:hover{transform:scale(1.18)}
  input,select,textarea{width:100%;padding:10px 14px;border:1.5px solid #E2E8F0;border-radius:10px;font-size:14px;font-family:'Noto Sans SC',sans-serif;color:#1E293B;outline:none;transition:border .18s;background:#fff}
  input:focus,select:focus,textarea:focus{border-color:#6366F1;box-shadow:0 0 0 3px rgba(99,102,241,.12)}
  textarea{resize:vertical;min-height:70px}
  .btn1{background:linear-gradient(135deg,#6366F1,#3B82F6);color:#fff;border:none;padding:12px 28px;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer;transition:all .2s;font-family:'Noto Sans SC',sans-serif}
  .btn1:hover{transform:translateY(-1px);box-shadow:0 8px 28px rgba(99,102,241,.38)}
  .btn1:disabled{opacity:.6;cursor:not-allowed;transform:none}
  .btn2{background:#fff;color:#475569;border:1.5px solid #E2E8F0;padding:12px 22px;border-radius:12px;font-size:14px;cursor:pointer;transition:all .18s;font-family:'Noto Sans SC',sans-serif}
  .btn2:hover{border-color:#94A3B8;background:#F8FAFC}
  .card{background:#fff;border-radius:16px;padding:24px;border:1px solid #E0E7FF;box-shadow:0 2px 14px rgba(99,102,241,.07)}
  .slabel{font-size:11px;font-weight:700;color:#6366F1;text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px}
  .flabel{font-size:14px;font-weight:600;color:#374151;margin-bottom:10px;display:block}
  .req{color:#EF4444;margin-left:2px}
  .tab{padding:8px 17px;border-radius:8px;border:none;cursor:pointer;font-size:13.5px;font-family:'Noto Sans SC',sans-serif;transition:all .18s}
  .tab.on{background:#6366F1;color:#fff}.tab:not(.on){background:#F1F5F9;color:#64748B}.tab:not(.on):hover{background:#E2E8F0}
  .pbar{height:5px;background:#E0E7FF;border-radius:3px;overflow:hidden}
  .pfill{height:100%;border-radius:3px;background:linear-gradient(90deg,#6366F1,#3B82F6);transition:width .4s ease}
  @keyframes fi{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  .fi{animation:fi .3s ease}
  @keyframes fl{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
  .fl{animation:fl 3.5s ease-in-out infinite}
`;

// ─── 根组件 ──────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView]           = useState('landing');
  const [step, setStep]           = useState(0);
  const [answers, setAnswers]     = useState(initAnswers());
  const [submitted, setSubmitted] = useState(false);
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminPwd, setAdminPwd]   = useState('');
  const [adminErr, setAdminErr]   = useState('');
  const [subs, setSubs]           = useState([]);
  const [tab, setTab]             = useState('overview');
  const [saving, setSaving]       = useState(false);
  const [expanded, setExpanded]   = useState(null);

  const loadSubs = async () => {
    try {
      const { data, error } = await supabase
        .from('survey_responses')
        .select('data')
        .order('id', { ascending: true });
      if (error) throw error;
      setSubs(data.map(row => row.data));
    } catch { setSubs([]); }
  };
  useEffect(() => { if (adminAuth) loadSubs(); }, [adminAuth]);

  const save = async () => {
    setSaving(true);
    try {
      const entry = { ...answers, id: Date.now(), at: new Date().toLocaleString('zh-CN') };
      const { error } = await supabase
        .from('survey_responses')
        .insert({ data: entry });
      if (error) throw error;
      setSubmitted(true);
    } catch { alert('提交失败，请重试'); }
    setSaving(false);
  };

  const up  = (k, v) => setAnswers(p => ({ ...p, [k]: v }));
  const tog = (k, v) => setAnswers(p => ({ ...p, [k]: p[k].includes(v) ? p[k].filter(x=>x!==v) : [...p[k], v] }));
  const canNext = () => { if (step===0) return answers.department && answers.role; if (step===1) return !!answers.usesAI; return true; };

  return (
    <>
      <style>{css}</style>
      {view==='landing'  && <Landing onSurvey={()=>{ setStep(0); setAnswers(initAnswers()); setSubmitted(false); setView('survey'); }} onAdmin={()=>setView('admin')} />}
      {view==='survey'   && !submitted && <SurveyShell step={step} setStep={setStep} answers={answers} up={up} tog={tog} onSubmit={save} saving={saving} canNext={canNext} onBack={()=>setView('landing')} />}
      {view==='survey'   && submitted  && <Thanks onBack={()=>setView('landing')} />}
      {view==='admin'    && !adminAuth && <Login pwd={adminPwd} setPwd={setAdminPwd} onLogin={()=>{ if(_vp(adminPwd)){setAdminAuth(true);setAdminErr('');}else setAdminErr('密码错误，请重试'); }} err={adminErr} onBack={()=>setView('landing')} />}
      {view==='admin'    && adminAuth  && <Dashboard subs={subs} tab={tab} setTab={setTab} onRefresh={loadSubs} onBack={()=>{setView('landing');setAdminAuth(false);}} expanded={expanded} setExpanded={setExpanded} />}
    </>
  );
}

// ─── Landing ─────────────────────────────────────────────────────────────────
function Landing({ onSurvey, onAdmin }) {
  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(140deg,#0F172A 0%,#1E2D5A 55%,#1E1B4B 100%)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 20px',position:'relative',overflow:'hidden'}}>
      {[...Array(4)].map((_,i)=><div key={i} style={{position:'absolute',borderRadius:'50%',border:'1px solid rgba(99,102,241,.10)',width:180+i*150,height:180+i*150,top:'50%',left:'50%',transform:'translate(-50%,-50%)',pointerEvents:'none'}} />)}
      <div style={{position:'absolute',top:80,right:100,width:240,height:240,background:'radial-gradient(circle,rgba(99,102,241,.18),transparent)',borderRadius:'50%',filter:'blur(50px)',pointerEvents:'none'}} />
      <div style={{position:'absolute',bottom:80,left:80,width:200,height:200,background:'radial-gradient(circle,rgba(59,130,246,.14),transparent)',borderRadius:'50%',filter:'blur(38px)',pointerEvents:'none'}} />
      <div style={{textAlign:'center',maxWidth:700,position:'relative',zIndex:1}}>
        <div className="fl" style={{fontSize:56,marginBottom:18}}>🤖</div>
        <div style={{display:'inline-block',background:'rgba(99,102,241,.14)',border:'1px solid rgba(99,102,241,.28)',borderRadius:30,padding:'5px 18px',marginBottom:22}}>
          <span style={{color:'#A5B4FC',fontSize:12.5,fontWeight:600,letterSpacing:'.04em'}}>2026 · 企业 AI 能力现状摸底调研</span>
        </div>
        <h1 style={{fontSize:44,fontWeight:800,color:'#fff',lineHeight:1.2,marginBottom:16,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>
          AI 融合度调研<br/>
          <span style={{background:'linear-gradient(90deg,#818CF8,#38BDF8)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>全员问卷</span>
        </h1>
        <p style={{color:'#94A3B8',fontSize:15.5,lineHeight:1.75,marginBottom:8}}>公司即将推行全员 AI 工具使用政策，本次调研旨在了解各岗位的使用现状与真实需求，帮助公司制定贴合实际的工具方案与培训计划。</p>
        <p style={{color:'#64748B',fontSize:13,marginBottom:40}}>📋 预计用时约 5 分钟 &nbsp;·&nbsp; 姓名可选填 &nbsp;·&nbsp; 数据仅供内部分析，不对外公开</p>
        <div style={{display:'flex',gap:14,justifyContent:'center',flexWrap:'wrap'}}>
          <button className="btn1" style={{fontSize:16,padding:'14px 38px',borderRadius:14}} onClick={onSurvey}>开始填写问卷 →</button>
          <button onClick={onAdmin} style={{background:'rgba(255,255,255,.06)',border:'1px solid rgba(255,255,255,.13)',color:'#94A3B8',padding:'14px 22px',borderRadius:14,fontSize:14,cursor:'pointer',fontFamily:"'Noto Sans SC',sans-serif",transition:'all .18s'}}
            onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,.12)'}
            onMouseOut={e=>e.currentTarget.style.background='rgba(255,255,255,.06)'}>管理员后台</button>
        </div>
        <div style={{marginTop:56,display:'flex',gap:40,justifyContent:'center',flexWrap:'wrap'}}>
          {[['📊','数据自动汇总'],['🔒','内部保密使用'],['⚡','约 5 分钟完成']].map(([ico,t])=>(
            <div key={t} style={{textAlign:'center'}}>
              <div style={{fontSize:26,marginBottom:7}}>{ico}</div>
              <div style={{color:'#CBD5E1',fontSize:13,fontWeight:500}}>{t}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Survey Shell ─────────────────────────────────────────────────────────────
function SurveyShell({ step, setStep, answers, up, tog, onSubmit, saving, canNext, onBack }) {
  const pct = Math.round(((step+1)/STEPS.length)*100);
  return (
    <div style={{minHeight:'100vh',background:'#EEF2FF',padding:'28px 20px'}}>
      <div style={{maxWidth:780,margin:'0 auto'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:22}}>
          <button className="btn2" style={{padding:'8px 16px',fontSize:13}} onClick={onBack}>← 返回首页</button>
          <div style={{display:'flex',gap:6,alignItems:'center'}}>
            {STEPS.map((s,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:6}}>
                <div style={{width:26,height:26,borderRadius:'50%',background:i<step?'#10B981':i===step?'#6366F1':'#E2E8F0',color:i<=step?'#fff':'#94A3B8',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,transition:'all .3s'}}>
                  {i<step?'✓':i+1}
                </div>
                {i<STEPS.length-1 && <div style={{width:24,height:2,background:i<step?'#10B981':'#E2E8F0',borderRadius:1,transition:'background .3s'}} />}
              </div>
            ))}
          </div>
          <span style={{fontSize:13,color:'#6366F1',fontWeight:600}}>{pct}%</span>
        </div>
        <div className="pbar" style={{marginBottom:26}}><div className="pfill" style={{width:`${pct}%`}} /></div>
        <div className="fi" key={step}>
          {step===0 && <Step0 answers={answers} up={up} />}
          {step===1 && <Step1 answers={answers} up={up} tog={tog} />}
          {step===2 && <Step2 answers={answers} tog={tog} />}
          {step===3 && <Step3 answers={answers} up={up} tog={tog} />}
        </div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:26}}>
          <button className="btn2" style={{visibility:step===0?'hidden':'visible'}} onClick={()=>setStep(s=>s-1)}>← 上一步</button>
          {step<STEPS.length-1
            ? <button className="btn1" disabled={!canNext()} onClick={()=>setStep(s=>s+1)}>下一步 →</button>
            : <button className="btn1" onClick={onSubmit} disabled={saving}>{saving?'提交中…':'提交问卷 ✓'}</button>
          }
        </div>
      </div>
    </div>
  );
}

// ─── Step 0：基本信息 ─────────────────────────────────────────────────────────
function Step0({ answers, up }) {
  return (
    <div className="card">
      <div className="slabel">Step 1 of 4</div>
      <h2 style={{fontSize:22,fontWeight:700,color:'#1E293B',marginBottom:4}}>请先告诉我们您的基本信息</h2>
      <p style={{color:'#94A3B8',fontSize:13.5,marginBottom:22}}>姓名为选填项，其余信息将用于部门维度分析。</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div>
          <label className="flabel">姓名（选填）</label>
          <input placeholder="您的姓名（可不填）" value={answers.name} onChange={e=>up('name',e.target.value)} />
        </div>
        <div>
          <label className="flabel">工作年限</label>
          <select value={answers.yearsOfWork} onChange={e=>up('yearsOfWork',e.target.value)}>
            <option value="">请选择</option>
            {['1年以内','1-3年','3-5年','5-10年','10年以上'].map(v=><option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="flabel">所在部门 <span className="req">*</span></label>
          <select value={answers.department} onChange={e=>up('department',e.target.value)}>
            <option value="">请选择部门</option>
            {DEPARTMENTS.map(d=><option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="flabel">岗位 <span className="req">*</span></label>
          <select value={answers.role} onChange={e=>up('role',e.target.value)}>
            <option value="">请选择岗位</option>
            {ROLES.map(r=><option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

// ─── Step 1：使用现状 ─────────────────────────────────────────────────────────
function Step1({ answers, up, tog }) {
  const active = answers.usesAI && answers.usesAI !== 'never';
  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div className="card">
        <div className="slabel">Step 2 of 4</div>
        <h2 style={{fontSize:22,fontWeight:700,color:'#1E293B',marginBottom:16}}>您目前使用 AI 工具的情况</h2>
        <label className="flabel">总体使用情况 <span className="req">*</span></label>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {[{v:'yes',icon:'🟢',l:'经常使用，已融入日常工作流程'},{v:'occasionally',icon:'🟡',l:'偶尔使用，处于探索 / 尝试阶段'},{v:'tried',icon:'🟠',l:'试用过，但没有坚持使用'},{v:'known',icon:'⚪',l:'了解 AI，但尚未实际使用'},{v:'never',icon:'🔴',l:'完全没有接触过 AI 工具'}].map(opt=>(
            <label key={opt.v} className={`rc ${answers.usesAI===opt.v?'on':''}`} onClick={()=>up('usesAI',opt.v)}>
              <span style={{fontSize:16}}>{opt.icon}</span> {opt.l}
            </label>
          ))}
        </div>
      </div>
      {active && (
        <div className="card fi">
          <label className="flabel">使用频率</label>
          <div style={{marginBottom:18}}>
            {['每天都用','每周 3-5 次','每周 1-2 次','每月几次','极少使用'].map(f=>(
              <span key={f} className={`tag ${answers.frequency===f?'on':''}`} onClick={()=>up('frequency',f)}>{f}</span>
            ))}
          </div>
          <label className="flabel">正在使用的 AI 工具（可多选）</label>
          <div style={{marginBottom:18}}>
            {AI_TOOLS.map(t=>(
              <span key={t} className={`tag ${answers.tools.includes(t)?'on':''}`} onClick={()=>tog('tools',t)}>
                {answers.tools.includes(t)?'✓ ':''}{t}
              </span>
            ))}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            <div>
              <label className="flabel">每月在 AI 工具上的付费情况</label>
              <select value={answers.monthlySpend} onChange={e=>up('monthlySpend',e.target.value)}>
                <option value="">请选择</option>
                {['完全免费使用','公司统一付费','个人付费 20-100元/月','个人付费 100-500元/月','个人付费 500元以上/月'].map(v=><option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="flabel">平均每天能节省多少时间？</label>
              <select value={answers.timeSaved} onChange={e=>up('timeSaved',e.target.value)}>
                <option value="">请选择</option>
                {['几乎没有节省','15分钟以内','15-30分钟','30分钟-1小时','1-2小时','2小时以上'].map(v=><option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div style={{marginTop:16}}>
            <label className="flabel">AI 使用熟练度自评</label>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              {[1,2,3,4,5].map(n=>(
                <span key={n} className="star" style={{color:n<=answers.proficiency?'#F59E0B':'#E2E8F0'}} onClick={()=>up('proficiency',n)}>★</span>
              ))}
              <span style={{fontSize:12.5,color:'#94A3B8',marginLeft:6}}>
                {['','入门','初级（会基本提问）','中级（能写有效提示词）','高级（能处理复杂任务）','专家（系统化运用/开发）'][answers.proficiency]}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Step 2：工作场景 ─────────────────────────────────────────────────────────
function Step2({ answers, tog }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div className="card">
        <div className="slabel">Step 3 of 4</div>
        <h2 style={{fontSize:22,fontWeight:700,color:'#1E293B',marginBottom:8}}>工作场景与顾虑</h2>
        <p style={{color:'#94A3B8',fontSize:13.5,marginBottom:18}}>包括正在使用以及希望未来使用 AI 的场景，可多选。</p>
        <label className="flabel">主要工作场景（可多选）</label>
        <div style={{marginBottom:8}}>
          {SCENARIOS.map(s=>(
            <span key={s} className={`tag ${answers.scenarios.includes(s)?'on':''}`} onClick={()=>tog('scenarios',s)}>
              {answers.scenarios.includes(s)?'✓ ':''}{s}
            </span>
          ))}
        </div>
      </div>
      <div className="card">
        <label className="flabel">使用或推广 AI 时，您最担心的是？（可多选）</label>
        <div>
          {CONCERNS.map(c=>(
            <span key={c} className={`tag ${answers.concerns.includes(c)?'on':''}`} onClick={()=>tog('concerns',c)}>
              {answers.concerns.includes(c)?'✓ ':''}{c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Step 3：需求与建议 ───────────────────────────────────────────────────────
function Step3({ answers, up, tog }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <div className="card">
        <div className="slabel">Step 4 of 4</div>
        <h2 style={{fontSize:22,fontWeight:700,color:'#1E293B',marginBottom:16}}>您对 AI 的期望与建议</h2>
        <label className="flabel">您最希望 AI 帮助解决哪些问题？（可多选）</label>
        <div style={{marginBottom:18}}>
          {AI_EXPECTATIONS.map(e=>(
            <span key={e} className={`tag ${answers.expectations.includes(e)?'on':''}`} onClick={()=>tog('expectations',e)}>
              {answers.expectations.includes(e)?'✓ ':''}{e}
            </span>
          ))}
        </div>
        <label className="flabel">补充说明（具体工作痛点或"其他"说明）</label>
        <textarea rows={3} placeholder="例如：每天要整理大量会议纪要，希望 AI 能自动生成结构化摘要；或每周需出多份数据报告，希望 AI 能辅助可视化…" value={answers.painPointsText} onChange={e=>up('painPointsText',e.target.value)} style={{marginBottom:18}} />
        <label className="flabel">您对公司推行 AI 工具政策的总体态度</label>
        <div style={{display:'flex',flexWrap:'wrap',gap:0,marginBottom:18}}>
          {[{v:'strongly_support',l:'💪 强烈支持，积极参与推进'},{v:'support',l:'👍 支持，期待落地效果'},{v:'neutral',l:'🤔 中立，需要更多信息'},{v:'reserved',l:'💭 有顾虑，待观察'},{v:'opposed',l:'❓ 持保留意见'}].map(opt=>(
            <span key={opt.v} className={`tag ${answers.attitude===opt.v?'on':''}`} onClick={()=>up('attitude',opt.v)} style={{marginBottom:6}}>{opt.l}</span>
          ))}
        </div>
        <label className="flabel">对公司 AI 推行的具体建议（选填）</label>
        <textarea rows={3} placeholder="例如：希望公司统一购买哪些工具、培训方式偏好、安全规范建议、绩效考核方式想法…" value={answers.suggestions} onChange={e=>up('suggestions',e.target.value)} />
      </div>
      <div style={{background:'#FFFBEB',border:'1px solid #FDE68A',borderRadius:12,padding:'13px 17px'}}>
        <p style={{fontSize:13,color:'#92400E',lineHeight:1.7}}>📋 提交后，您的回答将以匿名形式汇总分析，仅用于公司内部 AI 工具选型与培训规划，不用于其他任何用途。</p>
      </div>
    </div>
  );
}

// ─── Thanks ───────────────────────────────────────────────────────────────────
function Thanks({ onBack }) {
  return (
    <div style={{minHeight:'100vh',background:'#EEF2FF',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div className="card" style={{maxWidth:480,width:'100%',textAlign:'center',padding:52}}>
        <div style={{fontSize:60,marginBottom:16}}>🎉</div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#1E293B',marginBottom:12}}>提交成功，感谢您的参与！</h2>
        <p style={{color:'#64748B',lineHeight:1.75,marginBottom:28}}>您的反馈将直接影响公司 AI 工具选型和培训资源分配，期待与大家共同建设 AI 友好型工作环境。</p>
        <button className="btn1" onClick={onBack}>返回首页</button>
      </div>
    </div>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────
function Login({ pwd, setPwd, onLogin, err, onBack }) {
  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(140deg,#0F172A,#1E1B4B)',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{background:'rgba(255,255,255,.05)',border:'1px solid rgba(255,255,255,.12)',borderRadius:20,padding:44,maxWidth:380,width:'100%',backdropFilter:'blur(12px)'}}>
        <div style={{fontSize:40,textAlign:'center',marginBottom:14}}>🔐</div>
        <h2 style={{color:'#fff',textAlign:'center',fontSize:20,fontWeight:700,marginBottom:6}}>管理员登录</h2>
        <p style={{color:'#64748B',textAlign:'center',fontSize:13.5,marginBottom:24}}>请输入管理员密码以查看汇总数据</p>
        <input type="password" placeholder="请输入密码" value={pwd}
          onChange={e=>setPwd(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&onLogin()}
          style={{background:'rgba(255,255,255,.08)',border:'1px solid rgba(255,255,255,.18)',color:'#fff',marginBottom:10}} />
        {err && <p style={{color:'#F87171',fontSize:13,textAlign:'center',marginBottom:8}}>{err}</p>}
        <button className="btn1" style={{width:'100%',marginBottom:10}} onClick={onLogin}>进入后台</button>
        <button className="btn2" style={{width:'100%',background:'transparent',color:'#64748B',borderColor:'rgba(255,255,255,.12)'}} onClick={onBack}>返回首页</button>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ subs, tab, setTab, onRefresh, onBack, expanded, setExpanded }) {
  const n = subs.length;
  const cnt    = (arr, key) => arr.reduce((m,s)=>{ const v=s[key]; if(v) m[v]=(m[v]||0)+1; return m; },{});
  const cntArr = (arr, key) => { const m={}; arr.forEach(s=>{(s[key]||[]).forEach(v=>{m[v]=(m[v]||0)+1;})}); return m; };

  const byUse     = cnt(subs,'usesAI');
  const byAtt     = Object.entries(cnt(subs,'attitude')).map(([k,v])=>({name:{strongly_support:'强烈支持',support:'支持',neutral:'中立',reserved:'有顾虑',opposed:'保留意见'}[k]||k,v}));
  const byDeptArr = Object.entries(cnt(subs,'department')).sort((a,b)=>b[1]-a[1]).map(([name,v])=>({name,v}));
  const byTool    = Object.entries(cntArr(subs,'tools')).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([name,v])=>({name,v}));
  const bySce     = Object.entries(cntArr(subs,'scenarios')).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,v])=>({name,v}));
  const byCon     = Object.entries(cntArr(subs,'concerns')).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([name,v])=>({name,v}));
  const byExp     = Object.entries(cntArr(subs,'expectations')).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,v])=>({name,v}));

  const useMap   = {yes:'经常使用',occasionally:'偶尔使用',tried:'试用过',known:'了解未用',never:'从未使用'};
  const useColor = {yes:'#10B981',occasionally:'#F59E0B',tried:'#F97316',known:'#94A3B8',never:'#EF4444'};
  const byUseArr = Object.entries(byUse).map(([k,v])=>({name:useMap[k]||k,v,fill:useColor[k]||'#94A3B8'}));

  const exportCSV = () => {
    const headers=['姓名','部门','岗位','工作年限','使用情况','频率','工具','月付费','节省时间','熟练度','场景','顾虑','期望','补充说明','态度','建议','提交时间'];
    const rows=subs.map(s=>[s.name||'',s.department,s.role,s.yearsOfWork||'',useMap[s.usesAI]||s.usesAI||'',s.frequency||'',(s.tools||[]).join('、'),s.monthlySpend||'',s.timeSaved||'',s.proficiency||'',(s.scenarios||[]).join('、'),(s.concerns||[]).join('、'),(s.expectations||[]).join('、'),s.painPointsText||'',s.attitude||'',s.suggestions||'',s.at]);
    const csv=[headers,...rows].map(r=>r.map(c=>`"${String(c||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})); a.download=`AI调研数据_${new Date().toLocaleDateString('zh-CN')}.csv`; a.click();
  };

  const SBtn = ({ icon, label, color, onClick }) => (
    <button onClick={onClick} style={{display:'block',width:'100%',padding:'9px 12px',background:'transparent',border:'none',color:color||'#94A3B8',fontSize:13,cursor:'pointer',textAlign:'left',borderRadius:6,marginBottom:2,fontFamily:"'Noto Sans SC',sans-serif",transition:'all .15s'}}
      onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,.1)'}
      onMouseOut={e=>e.currentTarget.style.background='transparent'}>{icon} {label}</button>
  );

  return (
    <div style={{minHeight:'100vh',background:'#F1F5F9',display:'flex'}}>
      {/* 侧边栏 */}
      <div style={{width:220,background:'#1E1B4B',display:'flex',flexDirection:'column',flexShrink:0,minHeight:'100vh'}}>
        <div style={{padding:'28px 20px 18px',borderBottom:'1px solid rgba(255,255,255,.08)'}}>
          <div style={{fontSize:24,marginBottom:8}}>📊</div>
          <div style={{color:'#fff',fontWeight:700,fontSize:15}}>AI 调研后台</div>
          <div style={{color:'#6366F1',fontSize:11.5,marginTop:3}}>共收到 {n} 份问卷</div>
        </div>
        <nav style={{padding:'14px 12px',flex:1}}>
          {[['overview','🏠','数据概览'],['detail','📋','填报明细']].map(([k,ico,label])=>(
            <button key={k} onClick={()=>setTab(k)} style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'10px 12px',borderRadius:8,border:'none',background:tab===k?'rgba(99,102,241,.3)':'transparent',color:tab===k?'#fff':'#94A3B8',fontSize:14,cursor:'pointer',textAlign:'left',marginBottom:3,fontFamily:"'Noto Sans SC',sans-serif",fontWeight:tab===k?600:400,transition:'all .15s'}}>
              <span>{ico}</span> {label}
            </button>
          ))}
        </nav>
        <div style={{padding:'12px'}}>
          <SBtn icon="🔄" label="刷新数据" onClick={onRefresh} />
          <SBtn icon="⬇" label="导出 CSV" onClick={exportCSV} />
          <SBtn icon="←" label="返回首页" onClick={onBack} />
        </div>
      </div>

      {/* 主内容 */}
      <div style={{flex:1,padding:'26px',overflowY:'auto',maxHeight:'100vh'}}>
        {tab==='overview' && (
          <div style={{display:'flex',flexDirection:'column',gap:16}} className="fi">
            {/* KPI */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
              {[['总填报人数',n,'人','#6366F1'],['经常使用 AI',byUse.yes||0,'人','#10B981'],['从未使用',byUse.never||0,'人','#EF4444'],['支持推行',(byUse.yes||0)+(byUse.occasionally||0),'人','#F59E0B']].map(([l,v,u,c])=>(
                <div key={l} className="card" style={{textAlign:'center',padding:'18px 12px'}}>
                  <div style={{fontSize:32,fontWeight:800,color:c}}>{v}<span style={{fontSize:14,fontWeight:400}}>{u}</span></div>
                  <div style={{fontSize:12.5,color:'#374151',marginTop:4}}>{l}</div>
                </div>
              ))}
            </div>

            {/* 使用分布 + 态度 */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>AI 使用程度分布</div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart><Pie data={byUseArr.map(x=>({...x,value:x.v}))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label={({name,percent})=>`${name} ${Math.round(percent*100)}%`} labelLine={false} fontSize={10}>
                    {byUseArr.map((x,i)=><Cell key={i} fill={x.fill} />)}
                  </Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>推行态度分布</div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart><Pie data={byAtt.map(x=>({...x,value:x.v}))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label={({name,percent})=>`${name} ${Math.round(percent*100)}%`} labelLine={false} fontSize={10}>
                    {byAtt.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 部门 */}
            <div className="card">
              <div className="slabel" style={{marginBottom:10}}>各部门填报人数</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={byDeptArr} margin={{left:-10}}>
                  <XAxis dataKey="name" tick={{fontSize:11}} /><YAxis tick={{fontSize:11}} allowDecimals={false} />
                  <Tooltip formatter={v=>[v,'人数']} /><Bar dataKey="v" fill="#6366F1" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* 工具 + 场景 */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>工具使用 Top 10</div>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={byTool} layout="vertical" margin={{left:110,right:12}}>
                    <XAxis type="number" tick={{fontSize:10}} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tick={{fontSize:10}} width={110} />
                    <Tooltip formatter={v=>[v,'人数']} /><Bar dataKey="v" fill="#8B5CF6" radius={[0,4,4,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>使用场景 Top 8</div>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={bySce} layout="vertical" margin={{left:138,right:12}}>
                    <XAxis type="number" tick={{fontSize:10}} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tick={{fontSize:10}} width={138} />
                    <Tooltip formatter={v=>[v,'人数']} /><Bar dataKey="v" fill="#10B981" radius={[0,4,4,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 期望 + 顾虑 */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>员工核心期望 Top 8</div>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={byExp} layout="vertical" margin={{left:168,right:12}}>
                    <XAxis type="number" tick={{fontSize:10}} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tick={{fontSize:10}} width={168} />
                    <Tooltip formatter={v=>[v,'人数']} /><Bar dataKey="v" fill="#F59E0B" radius={[0,4,4,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>员工主要顾虑 Top 6</div>
                <div style={{display:'flex',flexDirection:'column',gap:10,paddingTop:4}}>
                  {byCon.map((c,i)=>(
                    <div key={c.name} style={{display:'flex',alignItems:'center',gap:10}}>
                      <span style={{fontSize:18,fontWeight:800,color:['#EF4444','#F97316','#F59E0B','#6366F1','#3B82F6','#94A3B8'][i],minWidth:24}}>{c.v}</span>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,color:'#374151',marginBottom:3}}>{c.name}</div>
                        <div style={{height:5,background:'#F1F5F9',borderRadius:3,overflow:'hidden'}}>
                          <div style={{height:'100%',width:`${n?Math.round(c.v/n*100):0}%`,background:['#EF4444','#F97316','#F59E0B','#6366F1','#3B82F6','#94A3B8'][i],borderRadius:3}} />
                        </div>
                      </div>
                      <span style={{fontSize:11,color:'#94A3B8',minWidth:30}}>{n?Math.round(c.v/n*100):0}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 建议摘录 */}
            {subs.some(s=>s.suggestions) && (
              <div className="card">
                <div className="slabel" style={{marginBottom:10}}>员工建议摘录</div>
                <div style={{display:'flex',flexDirection:'column',gap:9}}>
                  {subs.filter(s=>s.suggestions).slice(0,8).map(s=>(
                    <div key={s.id} style={{background:'#F8FAFC',borderLeft:'3px solid #6366F1',borderRadius:'0 8px 8px 0',padding:'9px 13px'}}>
                      <div style={{fontSize:13.5,color:'#374151',lineHeight:1.65}}>{s.suggestions}</div>
                      <div style={{fontSize:11.5,color:'#94A3B8',marginTop:4}}>{s.department} · {s.role} · {s.at}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 填报明细 */}
        {tab==='detail' && (
          <div style={{display:'flex',flexDirection:'column',gap:10}} className="fi">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:4}}>
              <h2 style={{fontSize:18,fontWeight:700,color:'#1E293B'}}>填报明细（共 {n} 条）</h2>
            </div>
            {n===0 && (
              <div className="card" style={{textAlign:'center',padding:60}}>
                <div style={{fontSize:48,marginBottom:12}}>📭</div>
                <p style={{color:'#94A3B8'}}>暂无填报数据，问卷提交后将在此处显示</p>
              </div>
            )}
            {subs.slice().reverse().map((s,i)=>(
              <div key={s.id} className="card" style={{cursor:'pointer',borderColor:expanded===i?'#6366F1':'#E0E7FF',transition:'all .18s'}} onClick={()=>setExpanded(expanded===i?null:i)}>
                <div style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}>
                  <div style={{width:34,height:34,borderRadius:'50%',background:'linear-gradient(135deg,#6366F1,#3B82F6)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:13,flexShrink:0}}>
                    {s.name?s.name[0]:(subs.length-i)}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:600,color:'#1E293B',fontSize:14}}>{s.name||'匿名'} <span style={{fontWeight:400,color:'#64748B',fontSize:13}}>· {s.department} / {s.role}</span></div>
                    <div style={{fontSize:12,color:'#94A3B8'}}>{s.at}</div>
                  </div>
                  {s.usesAI && <span style={{background:{yes:'#DCFCE7',occasionally:'#FEF9C3',tried:'#FFEDD5',known:'#F1F5F9',never:'#FEE2E2'}[s.usesAI]||'#F1F5F9',color:{yes:'#166534',occasionally:'#854D0E',tried:'#C2410C',known:'#475569',never:'#DC2626'}[s.usesAI]||'#475569',padding:'3px 10px',borderRadius:20,fontSize:12,fontWeight:500}}>{useMap[s.usesAI]||s.usesAI}</span>}
                  <span style={{color:'#94A3B8',fontSize:12}}>{expanded===i?'▲':'▼'}</span>
                </div>
                {expanded===i && (
                  <div style={{marginTop:14,paddingTop:14,borderTop:'1px solid #F1F5F9'}} className="fi">
                    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:7,fontSize:13,marginBottom:11}}>
                      {[['使用频率',s.frequency],['月付费',s.monthlySpend],['节省时间',s.timeSaved],['熟练度',s.proficiency?`${s.proficiency}/5`:null],['工作年限',s.yearsOfWork]].map(([k,v])=>v?(
                        <div key={k} style={{background:'#F8FAFC',borderRadius:7,padding:'6px 10px'}}><span style={{color:'#94A3B8'}}>{k}：</span><span style={{color:'#374151'}}>{v}</span></div>
                      ):null)}
                    </div>
                    {s.tools?.length>0&&<div style={{fontSize:13,marginBottom:6}}><span style={{color:'#94A3B8'}}>工具：</span><span style={{color:'#374151'}}>{s.tools.join('、')}</span></div>}
                    {s.scenarios?.length>0&&<div style={{fontSize:13,marginBottom:6}}><span style={{color:'#94A3B8'}}>场景：</span><span style={{color:'#374151'}}>{s.scenarios.join('、')}</span></div>}
                    {s.expectations?.length>0&&<div style={{fontSize:13,marginBottom:6}}><span style={{color:'#94A3B8'}}>期望：</span><span style={{color:'#374151'}}>{s.expectations.join('、')}</span></div>}
                    {s.concerns?.length>0&&<div style={{fontSize:13,marginBottom:6}}><span style={{color:'#94A3B8'}}>顾虑：</span><span style={{color:'#374151'}}>{s.concerns.join('、')}</span></div>}
                    {s.painPointsText&&<div style={{fontSize:13,marginBottom:6,background:'#FFF7ED',borderRadius:7,padding:'7px 11px'}}><span style={{color:'#94A3B8'}}>补充：</span><span style={{color:'#374151'}}>{s.painPointsText}</span></div>}
                    {s.suggestions&&<div style={{fontSize:13,background:'#EEF2FF',borderRadius:7,padding:'7px 11px'}}><span style={{color:'#94A3B8'}}>建议：</span><span style={{color:'#4338CA'}}>{s.suggestions}</span></div>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
