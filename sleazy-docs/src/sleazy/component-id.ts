import catalog from './catalog.json';
// Legacy history was scoped by pathname; translate it once using the originating app.
export function legacyId(path:string,name:string,origin:string) {
  const host=new URL(origin).hostname;
  const port=new URL(origin).port;
  let library=host.startsWith('hatch.')||port==='5176'?'hatch':host.startsWith('inkling.')||port==='5175'?'inkling':'ai-elements';
  if(path==='/shadcn') library='shadcn';
  if(path.startsWith('/lib/')) library=({'magicui.design':'magicui','ui.aceternity.com':'aceternity','reactbits.dev':'reactbits'} as Record<string,string>)[decodeURIComponent(path.slice(5))]||'';
  return catalog.find(item=>item.library===library && item.name===name)?.id;
}
