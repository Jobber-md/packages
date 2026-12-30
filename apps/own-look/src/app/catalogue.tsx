'use client';

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@jobber-space/components/accordion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jobber-space/components/breadcrumb';
import { Button } from '@jobber-space/components/button';
import { Calendar } from '@jobber-space/components/calendar';
import {
  Carousel,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from '@jobber-space/components/carousel';
import { ColumnChart } from '@jobber-space/components/chart-column';
import { LineChart } from '@jobber-space/components/chart-line';
import { Checkbox } from '@jobber-space/components/checkbox';
import {
  Diagram,
  DiagramContent,
  DiagramControls,
  DiagramEdge,
  DiagramFit,
  DiagramMinimap,
  DiagramNode,
  DiagramPort,
  DiagramSurface,
  DiagramZoomIn,
  DiagramZoomOut,
} from '@jobber-space/components/diagram';
import { LinkOverlay, LinkOverlayLink } from '@jobber-space/components/link-overlay';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@jobber-space/components/navigation-menu';
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from '@jobber-space/components/pagination';
import { Radio } from '@jobber-space/components/radio';
import { RadioGroup } from '@jobber-space/components/radio-group';
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuLabel,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMenuSubPanel,
  SidebarNav,
  SidebarProvider,
  SidebarTrigger,
} from '@jobber-space/components/sidebar';
import { SortableHandle, SortableItem, SortableList } from '@jobber-space/components/sortable';
import {
  Stepper,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@jobber-space/components/stepper';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@jobber-space/components/table';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@jobber-space/components/tabs';
import { TextLink } from '@jobber-space/components/text-link';
import { Tree } from '@jobber-space/components/tree';

const visits = [
  { day: 'Mon', visits: 18, loans: 9 },
  { day: 'Tue', visits: 24, loans: 15 },
  { day: 'Wed', visits: 31, loans: 12 },
  { day: 'Thu', visits: 22, loans: 17 },
  { day: 'Fri', visits: 40, loans: 26 },
];

const series = {
  visits: { label: 'Visits', color: 'var(--ink)' },
  loans: { label: 'Loans', color: 'var(--alarm)' },
};

const shelves = [
  {
    value: 'science',
    label: 'Science',
    children: [
      { value: 'rivers', label: 'Rivers' },
      { value: 'glue', label: 'Glue' },
    ],
  },
  { value: 'fiction', label: 'Fiction', children: [{ value: 'night', label: 'Night' }] },
];

const queue: Record<string, string> = {
  rivers: 'Field notes on rivers',
  glue: 'A short history of glue',
  bakery: 'The night bakery',
};

const loan = [
  { value: 'book', title: 'Book', text: 'Find its card.' },
  { value: 'reader', title: 'Reader', text: 'Write the name on it.' },
  { value: 'date', title: 'Date', text: 'Stamp the day it is due.' },
];

/** The parts that lead around the catalogue and show its data, on invented data. */
export function Catalogue() {
  return (
    <>
      <h2>Catalogue</h2>

      <NavigationMenu aria-label="Library">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Halls</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#north">North hall</NavigationMenuLink>
              <NavigationMenuLink href="#south">South hall</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#hours" current>
              Hours
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <Breadcrumb aria-label="Where you are">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#shelves">Shelves</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Science</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <SidebarProvider>
        <div className="desk">
          <Sidebar aria-label="Desk">
            <SidebarNav aria-label="Desk" current="lent" defaultExpanded={['loans']}>
              <SidebarContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuSub value="loans">
                      <SidebarMenuButton value="loans">
                        <SidebarMenuLabel>Loans</SidebarMenuLabel>
                      </SidebarMenuButton>
                      <SidebarMenuSubPanel aria-label="Loans">
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton value="lent">Lent</SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton value="late">Late</SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSubPanel>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton value="readers">
                      <SidebarMenuLabel>Readers</SidebarMenuLabel>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarContent>
            </SidebarNav>
          </Sidebar>
          <div>
            <SidebarTrigger label="Fold the desk" />
            <p>
              Nine books are due. <TextLink href="#rules">The rules</TextLink> and{' '}
              <TextLink variant="dotted" href="#fines">
                the fines
              </TextLink>
              .
            </p>
          </div>
        </div>
      </SidebarProvider>

      <Tabs defaultValue="tree">
        <TabsList aria-label="Views">
          <TabsTab value="tree">Shelves</TabsTab>
          <TabsTab value="table">Books</TabsTab>
        </TabsList>
        <TabsPanel value="tree">
          <Tree aria-label="Shelves" items={shelves} defaultExpanded={['science']} />
        </TabsPanel>
        <TabsPanel value="table">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead variant="number">Copies</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>The night bakery</TableCell>
                <TableCell variant="number">4</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TabsPanel>
      </Tabs>

      <Tabs variant="notes" defaultValue="new">
        <TabsList aria-label="Notes">
          <TabsTab value="new">New</TabsTab>
          <TabsTab value="kept">Kept</TabsTab>
        </TabsList>
      </Tabs>

      <Accordion defaultValue={['pickup']}>
        <AccordionItem value="pickup">
          <AccordionHeader>
            <AccordionTrigger>Where do I pick a book up?</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>At the desk by the door.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="renew">
          <AccordionHeader>
            <AccordionTrigger>How often can I renew?</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Twice, a fortnight each.</AccordionPanel>
        </AccordionItem>
      </Accordion>

      <div className="actions">
        <span>
          <Checkbox id="large" defaultChecked /> <label htmlFor="large">Large print</label>
        </span>
        <span>
          <Checkbox id="some" checked="indeterminate" /> <label htmlFor="some">Some volumes</label>
        </span>
        <RadioGroup aria-label="Pick up" defaultValue="desk">
          <span>
            <Radio id="desk" value="desk" /> <label htmlFor="desk">Desk</label>
          </span>
          <span>
            <Radio id="post" value="post" /> <label htmlFor="post">Post</label>
          </span>
        </RadioGroup>
      </div>

      <SortableList
        defaultValue={Object.keys(queue)}
        label={(key) => queue[key] ?? key}
        render={<ol />}
      >
        {(keys) =>
          keys.map((key) => (
            <SortableItem key={key} value={key} render={<li />}>
              <SortableHandle value={key} aria-label={`Move: ${queue[key] ?? key}`} />
              {queue[key]}
            </SortableItem>
          ))
        }
      </SortableList>

      <LinkOverlay render={<article />}>
        <LinkOverlayLink href="#rivers">Field notes on rivers</LinkOverlayLink>
        <Button>Reserve</Button>
      </LinkOverlay>

      <Calendar defaultMonth="2026-05" defaultValue="2026-05-14" today="2026-05-12" />

      <Carousel aria-label="New arrivals">
        <CarouselViewport>
          <CarouselContent>
            {Object.values(queue).map((title) => (
              <CarouselItem key={title}>
                <strong>{title}</strong>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselIndicators count={3} />
      </Carousel>

      <ColumnChart data={visits} x="day" series={series} integer label="Visits by day" />
      <LineChart data={visits} x="day" series={series} dots label="Trend by day" />

      <Diagram defaultPositions={{ lent: { x: 20, y: 30 }, back: { x: 230, y: 110 } }}>
        <DiagramSurface aria-label="A book's way">
          <DiagramContent>
            <DiagramEdge value="way" from="lent:out" to="back:in" />
            <DiagramNode value="lent">
              Lent
              <DiagramPort value="lent:out" side="right" />
            </DiagramNode>
            <DiagramNode value="back">
              <DiagramPort value="back:in" side="left" />
              Returned
            </DiagramNode>
          </DiagramContent>
          <DiagramControls>
            <DiagramZoomOut />
            <DiagramZoomIn />
            <DiagramFit />
          </DiagramControls>
          <DiagramMinimap />
        </DiagramSurface>
      </Diagram>

      <Pagination aria-label="Pages" pageCount={9} defaultPage={2}>
        <PaginationList>
          <PaginationItem>
            <PaginationPrevious />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink page={1} />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink page={2} />
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext />
          </PaginationItem>
        </PaginationList>
      </Pagination>

      <Stepper aria-label="Lend a book" defaultValue="reader">
        <StepperList>
          {loan.map((step) => (
            <StepperItem key={step.value} value={step.value}>
              <StepperTrigger />
              <StepperTitle>{step.title}</StepperTitle>
              <StepperSeparator />
            </StepperItem>
          ))}
        </StepperList>
        {loan.map((step) => (
          <StepperPanel key={step.value} value={step.value}>
            {step.text}
          </StepperPanel>
        ))}
        <StepperPrevious />
        <StepperNext />
      </Stepper>
    </>
  );
}
