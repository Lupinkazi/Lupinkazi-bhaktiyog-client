import Link from "next/link";
import Image from "next/image";
import { BookOpen, Images, CalendarDays, Compass } from "lucide-react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validSession,sessionName } from "@/lib/server/admin-session";
import { fields, labels, listContent, type Section, type Entry } from "@/lib/server/content";
import ContentDialog from "./content-dialog";
import SignOut from "./sign-out";
import { save } from "./actions";

const sections = {
  "jyotish-consultation": {name:"ज्योतिष परामर्श",icon:Compass},
  publications:{name:"प्रकाशन",icon:BookOpen},
  gallery:{name:"तस्बिरसङ्ग्रह",icon:Images},
  programs:{name:"कार्यक्रम",icon:CalendarDays}
};
const messages: Record<string,string> = {saved:"परिवर्तन प्रकाशित भयो।",missing:"यो सामग्री उपलब्ध छैन।",invalid:"कृपया विवरण जाँच्नुहोस्।",cover:"५ एमबीसम्मको JPG, PNG वा WebP तस्बिर छान्नुहोस्।",image:"साइटमा उपलब्ध चित्रको पथ राख्नुहोस्।",video:"YouTube, Facebook, Instagram, वा अन्य सामाजिक सञ्जालको HTTPS लिङ्क राख्नुहोस्।"};

function Editor({section,item}:{section:Section,item?:Entry}) {
  return <form action={save.bind(null,section,item?.id ?? "")} className="editor">
    {fields[section].map(key=><label key={key}>{labels[key]}
      {key==="cover" ? <>
        {item?.cover && <Image src={item.cover} width={90} height={72} alt="हालको आवरण" style={{objectFit:"contain"}}/>}
        <input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp" required={!item?.cover}/>
        <small>JPG, PNG वा WebP · अधिकतम ५ एमबी{item?.cover && " · नयाँ चित्र नछाने हालकै आवरण रहन्छ।"}</small>
      </> : key==="src" ? <>
        {item?.src && <Image src={item.src} width={90} height={72} alt="हालको तस्बिर" style={{objectFit:"contain"}}/>}
        <input type="file" name="srcFile" accept="image/jpeg,image/png,image/webp" required={!item?.src}/>
        <small>JPG, PNG वा WebP · अधिकतम ५ एमबी{item?.src && " · नयाँ चित्र नछाने हालकै तस्बिर रहन्छ।"}</small>
      </> : key==="thumbnail" ? <>
        {item?.thumbnail && <Image src={item.thumbnail} width={90} height={72} alt="हालको कार्यक्रम चित्र" style={{objectFit:"contain"}}/>}
        <input type="file" name="thumbnailFile" accept="image/jpeg,image/png,image/webp" required={!item?.thumbnail}/>
        <small>JPG, PNG वा WebP · अधिकतम ५ एमबी{item?.thumbnail && " · नयाँ चित्र नछाने हालकै चित्र रहन्छ।"}</small>
      </> : key==="status" ? <select name={key} defaultValue={item?.status || "past"}><option value="past">सम्पन्न</option><option value="live">प्रत्यक्ष</option></select>
      : key==="description" ? <textarea name={key} rows={3} maxLength={2000} defaultValue={item?.[key]} required={section!=="publications"}/>
      : <input name={key} defaultValue={item?.[key]} required maxLength={2000} type={key==="videoUrl"?"url":"text"} placeholder={["src","cover","thumbnail"].includes(key)?"/images/…":undefined}/>}
    </label>)}
    <button className="publish">प्रकाशित गर्नुहोस्</button>
  </form>
}

export default async function Dashboard({searchParams}:{searchParams:Promise<{section?:string,result?:string}>}) {
  if (!validSession((await cookies()).get(sessionName)?.value)) redirect("/login");
  const query=await searchParams;
  const section:Section = query.section && Object.hasOwn(sections,query.section) ? query.section as Section : "jyotish-consultation";
  const rows=await listContent(section);
  return <main className="workspace"><header className="mast"><div><Image src="/images/bhakti-yoga-foundation-nepal-seal.webp" width={52} height={52} alt=""/><strong>भक्ति योग फाउण्डेशन नेपाल</strong></div><SignOut/></header>
    <div className="desk"><h1 lang="en">Admin Dashboard</h1>
    <nav aria-label="सामग्रीका विभाग">{Object.entries(sections).map(([key,{name,icon:Icon}])=><Link key={key} href={"/admin?section="+key} aria-current={section===key?"page":undefined}><Icon aria-hidden size={24}/>{name}</Link>)}</nav>
    <section><header className="section-head"><div><h2>{sections[section].name}</h2><span>{rows.length.toLocaleString("ne-NP")} सामग्री</span></div><Link href={"/"+section}>पृष्ठ हेर्नुहोस् ↗</Link></header>
    {query.result && Object.hasOwn(messages,query.result) && <p role="status">{messages[query.result]}</p>}
    <div className="add-toolbar"><ContentDialog mode="add"><Editor section={section}/></ContentDialog></div>
    {rows.map(item => <article className="content-row" key={item.id}>
      <h3>{item.title}</h3>
      <div className="row-actions">
        <ContentDialog mode="edit" title={item.title}><Editor section={section} item={item}/></ContentDialog>
        <ContentDialog mode="delete" title={item.title}>
          <form action={save.bind(null,section,item.id)} className="remove">
            <label><input type="checkbox" required name="confirm"/> यो सामग्री हटाउने पुष्टि गर्छु।</label>
            <button name="operation" value="delete">हटाउनुहोस्</button>
          </form>
        </ContentDialog>
      </div>
    </article>)}    </section></div></main>;
}


