"use client";
import {Command} from "cmdk";
export default function Demo() {
return <Command label="Command menu" className="w-64 rounded-xl border border-current/15 p-2"><Command.Input placeholder="Search…" className="mb-2 w-full border-b border-current/10 bg-transparent px-3 py-2 text-sm outline-none"/><Command.List><Command.Empty className="p-3 text-sm">No results.</Command.Empty><Command.Item className="cursor-pointer rounded-md px-3 py-2 text-sm data-[selected=true]:bg-current/10">Search components</Command.Item><Command.Item className="cursor-pointer rounded-md px-3 py-2 text-sm data-[selected=true]:bg-current/10">Build a taste kit</Command.Item><Command.Item className="cursor-pointer rounded-md px-3 py-2 text-sm data-[selected=true]:bg-current/10">Open settings</Command.Item></Command.List></Command>;
}
