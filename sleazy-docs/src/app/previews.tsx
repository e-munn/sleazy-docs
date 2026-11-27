import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../content/accordion";
import { Alert, AlertDescription, AlertTitle } from "../../content/alert";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../../content/breadcrumb";
import { ButtonGroup } from "../../content/button-group";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../content/collapsible";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "../../content/empty";
import { Field, FieldDescription, FieldLabel } from "../../content/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../../content/input-group";
import { Item, ItemContent, ItemDescription, ItemTitle } from "../../content/item";
import { NativeSelect, NativeSelectOption } from "../../content/native-select";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "../../content/pagination";
import { Select, SelectTrigger, SelectValue } from "../../content/select";
import { Spinner } from "../../content/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../content/table";
import { ToggleGroup, ToggleGroupItem } from "../../content/toggle-group";
import { Avatar, AvatarFallback } from "../../content/avatar";
import { Badge } from "../../content/badge";
import { Button } from "../../content/button";
import { Card, CardDescription, CardHeader, CardTitle } from "../../content/card";
import { Checkbox } from "../../content/checkbox";
import { Input } from "../../content/input";
import { Kbd, KbdGroup } from "../../content/kbd";
import { Label } from "../../content/label";
import { Progress } from "../../content/progress";
import { RadioGroup, RadioGroupItem } from "../../content/radio-group";
import { Separator } from "../../content/separator";
import { Skeleton } from "../../content/skeleton";
import { Slider } from "../../content/slider";
import { Switch } from "../../content/switch";
import { Tabs, TabsList, TabsTrigger } from "../../content/tabs";
import { Textarea } from "../../content/textarea";
import { Toggle } from "../../content/toggle";

// Live previews, keyed by the file name in /content.
export const previews: Record<string, React.ReactNode> = {
  avatar: (
    <div className="flex gap-2">
      <Avatar><AvatarFallback>EM</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>SD</AvatarFallback></Avatar>
    </div>
  ),
  badge: (
    <div className="flex gap-1.5">
      <Badge>New</Badge>
      <Badge variant="secondary">Beta</Badge>
      <Badge variant="outline">v0.1</Badge>
    </div>
  ),
  button: (
    <div className="flex gap-1.5">
      <Button>Save</Button>
      <Button variant="outline">Cancel</Button>
    </div>
  ),
  card: (
    <Card className="w-full" size="sm">
      <CardHeader>
        <CardTitle>Deploy</CardTitle>
        <CardDescription>Ready in 42s</CardDescription>
      </CardHeader>
    </Card>
  ),
  checkbox: (
    <Label><Checkbox defaultChecked /> Remember me</Label>
  ),
  input: <Input placeholder="you@example.com" />,
  kbd: (
    <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
  ),
  label: <Label>Email address</Label>,
  progress: <Progress value={64} className="w-full" />,
  "radio-group": (
    <RadioGroup defaultValue="monthly">
      <Label><RadioGroupItem value="monthly" /> Monthly</Label>
      <Label><RadioGroupItem value="yearly" /> Yearly</Label>
    </RadioGroup>
  ),
  separator: (
    <div className="flex h-5 items-center gap-3 text-sm">
      <span>Docs</span><Separator orientation="vertical" /><span>Source</span>
    </div>
  ),
  skeleton: (
    <div className="flex w-full items-center gap-3">
      <Skeleton className="size-8 rounded-full" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  ),
  slider: <Slider defaultValue={[40]} className="w-full" />,
  switch: (
    <Label><Switch defaultChecked /> Notifications</Label>
  ),
  tabs: (
    <Tabs defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
  textarea: <Textarea placeholder="Leave a note" className="min-h-14" />,
  toggle: <Toggle defaultPressed aria-label="Bold"><b>B</b></Toggle>,
  accordion: (
    <Accordion className="w-full" defaultValue={["ship"]}>
      <AccordionItem value="ship">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>2 to 4 days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  alert: (
    <Alert>
      <AlertTitle>Saved</AlertTitle>
      <AlertDescription>Changes are live.</AlertDescription>
    </Alert>
  ),
  breadcrumb: (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#">Docs</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Button</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  "button-group": (
    <ButtonGroup>
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
  ),
  collapsible: (
    <Collapsible defaultOpen className="flex flex-col gap-1 text-sm">
      <CollapsibleTrigger>3 files changed</CollapsibleTrigger>
      <CollapsibleContent className="text-muted-foreground">grid.tsx, click.ts, sleazy.css</CollapsibleContent>
    </Collapsible>
  ),
  empty: (
    <Empty className="p-0">
      <EmptyHeader>
        <EmptyTitle>No results</EmptyTitle>
        <EmptyDescription>Try another search.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
  field: (
    <Field>
      <FieldLabel>Username</FieldLabel>
      <Input placeholder="elijah" />
      <FieldDescription>Shown on your profile.</FieldDescription>
    </Field>
  ),
  "input-group": (
    <InputGroup>
      <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
      <InputGroupInput placeholder="munn.studio" />
    </InputGroup>
  ),
  item: (
    <Item variant="outline" size="sm" className="w-full">
      <ItemContent>
        <ItemTitle>Two-factor auth</ItemTitle>
        <ItemDescription>Enabled</ItemDescription>
      </ItemContent>
    </Item>
  ),
  "native-select": (
    <NativeSelect defaultValue="ts">
      <NativeSelectOption value="ts">TypeScript</NativeSelectOption>
      <NativeSelectOption value="js">JavaScript</NativeSelectOption>
    </NativeSelect>
  ),
  pagination: (
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href="#" isActive>2</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href="#">3</PaginationLink></PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  select: (
    <Select defaultValue="Dark">
      <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
    </Select>
  ),
  spinner: <Spinner className="size-5" />,
  table: (
    <Table className="text-xs">
      <TableHeader>
        <TableRow><TableHead>Plan</TableHead><TableHead className="text-right">Price</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        <TableRow><TableCell>Free</TableCell><TableCell className="text-right">$0</TableCell></TableRow>
        <TableRow><TableCell>Pro</TableCell><TableCell className="text-right">$12</TableCell></TableRow>
      </TableBody>
    </Table>
  ),
  "toggle-group": (
    <ToggleGroup variant="outline" defaultValue={["left"]}>
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center">Center</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  ),
};
