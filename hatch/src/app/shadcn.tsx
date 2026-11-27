import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Checkbox } from "../components/ui/checkbox";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "../components/ui/empty";
import { Input } from "../components/ui/input";
import { Progress } from "../components/ui/progress";
import { Skeleton } from "../components/ui/skeleton";
import { Slider } from "../components/ui/slider";
import { Switch } from "../components/ui/switch";
import { Live } from "./live";

// shadcn components with hatching. Solid means committed; hatched means in between.
// files: the component sources a card copies (from src/components/ui).
export const SHADCN: { name: string; files: string[]; preview: React.ReactNode }[] = [
  {
    name: "button",
    files: ["button"],
    preview: (
      <Live>
        <div className="flex items-center gap-3">
          <Button variant="hatch">Deploy</Button>
          <Button variant="ghost">Cancel</Button>
        </div>
      </Live>
    ),
  },
  {
    name: "card",
    files: ["card"],
    preview: (
      <Card className="w-64">
        <CardHeader>
          <CardTitle>Section A</CardTitle>
          <CardDescription>Ground floor, north wing.</CardDescription>
        </CardHeader>
      </Card>
    ),
  },
  {
    name: "badge",
    files: ["badge"],
    preview: (
      <div className="flex gap-2">
        <Badge variant="hatch">Existing</Badge>
        <Badge variant="hatch" className="tile-cross">Proposed</Badge>
        <Badge variant="hatch" className="tile-dots">Removed</Badge>
      </div>
    ),
  },
  {
    name: "progress",
    files: ["progress"],
    preview: (
      <div className="w-56">
        <Progress value={62} />
      </div>
    ),
  },
  {
    name: "slider",
    files: ["slider"],
    preview: (
      <Live>
        <div className="w-56">
          <Slider defaultValue={[40]} />
        </div>
      </Live>
    ),
  },
  {
    name: "switch",
    files: ["switch"],
    preview: (
      <Live>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <Switch /> Draft
          </label>
          <label className="flex items-center gap-2">
            <Switch defaultChecked /> Live
          </label>
        </div>
      </Live>
    ),
  },
  {
    name: "checkbox",
    files: ["checkbox"],
    preview: (
      <Live>
        <div className="flex gap-5 text-sm">
          <label className="flex items-center gap-2">
            <Checkbox defaultChecked /> All
          </label>
          <label className="flex items-center gap-2">
            <Checkbox indeterminate /> Some
          </label>
          <label className="flex items-center gap-2">
            <Checkbox /> None
          </label>
        </div>
      </Live>
    ),
  },
  {
    name: "input",
    files: ["input"],
    preview: (
      <Live>
        <div className="flex w-56 flex-col gap-2">
          <Input readOnly defaultValue="Read only" />
          <Input placeholder="Editable" />
        </div>
      </Live>
    ),
  },
  {
    name: "skeleton",
    files: ["skeleton"],
    preview: (
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    ),
  },
  {
    name: "empty",
    files: ["empty"],
    preview: (
      <Empty className="w-64">
        <EmptyHeader>
          <EmptyTitle>No data</EmptyTitle>
          <EmptyDescription>Nothing drawn here yet.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    ),
  },
];
