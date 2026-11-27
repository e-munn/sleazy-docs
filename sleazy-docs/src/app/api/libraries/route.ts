import { NextRequest } from "next/server";
import { admin, allowedRequest, backendReady, context } from "@/lib/backend/server";
import { libraryDirectory } from "@/sleazy/library-directory";

// Only public catalog fields leave the server; filtering is instant in the add dialog.
export async function GET(request: NextRequest) {
  const ctx = context(request);
  if (!allowedRequest(request)) return ctx.json({error:"Origin not allowed"},403);
  if (!backendReady()) return ctx.json({libraries:libraryDirectory, source:"bundled"});
  try {
    const {data,error} = await admin().from("libraries").select("id,name,origin").order("name").limit(1000);
    if (error) throw error;
    const libraries = (data ?? []).map(row => {
      const known = libraryDirectory.find(item => item.id === row.id);
      return {...known, ...row, name:known?.name ?? row.name};
    });
    return ctx.json({libraries, source:"database"});
  } catch {
    return ctx.json({libraries:libraryDirectory, source:"bundled"});
  }
}
