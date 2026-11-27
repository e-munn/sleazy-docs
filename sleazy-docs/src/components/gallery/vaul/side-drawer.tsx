"use client";
import {Drawer} from "vaul";
export default function Demo() {
return <Drawer.Root direction="right"><Drawer.Trigger className="rounded-lg border border-current/15 px-4 py-2 text-sm">Open drawer</Drawer.Trigger><Drawer.Portal><Drawer.Overlay className="fixed inset-0 z-[90] bg-black/30"/><Drawer.Content className="fixed z-[91] rounded-t-2xl border border-zinc-200 bg-white p-6 text-zinc-900" style={{ right:0,top:0,bottom:0,width:320 }}><Drawer.Title className="text-lg font-medium">Your taste kit</Drawer.Title><Drawer.Description className="mt-2 text-sm text-zinc-500">Keep the components you reach for.</Drawer.Description><Drawer.Close className="mt-5 rounded-lg border px-4 py-2">Done</Drawer.Close></Drawer.Content></Drawer.Portal></Drawer.Root>;
}
