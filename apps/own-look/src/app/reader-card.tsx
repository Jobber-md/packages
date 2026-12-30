import { Alert, AlertBody, AlertTitle } from '@jobber-space/components/alert';
import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { Badge } from '@jobber-space/components/badge';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@jobber-space/components/card';
import { Chip, ChipCount, ChipGroup } from '@jobber-space/components/chip';
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@jobber-space/components/code-block';
import {
  DataList,
  DataListItem,
  DataListItemLabel,
  DataListItemValue,
} from '@jobber-space/components/data-list';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@jobber-space/components/empty';
import { IconTile } from '@jobber-space/components/icon-tile';
import { Message, MessageBubble, MessageHeader } from '@jobber-space/components/message';
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from '@jobber-space/components/meter';
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from '@jobber-space/components/progress';
import { ProgressRing } from '@jobber-space/components/progress-ring';
import { Row, RowBody, RowEnd, RowList, RowTitle } from '@jobber-space/components/row-list';
import { TextSkeleton } from '@jobber-space/components/skeleton';
import { Status, StatusIndicator } from '@jobber-space/components/status';

/** The marks and the surfaces: each given no variant, and each value this app has for it. */
export function ReaderCard() {
  return (
    <>
      <Alert tone="alarm">
        <AlertBody>
          <AlertTitle>One book is late</AlertTitle>
          The night bakery was due on 21 May.
        </AlertBody>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>
            <Avatar>
              <AvatarFallback>AP</AvatarFallback>
            </Avatar>
            Ana Pop <Badge>Reader</Badge> <Badge tone="alarm">Late</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataList>
            <DataListItem>
              <DataListItemLabel>Card</DataListItemLabel>
              <DataListItemValue>No. 118</DataListItemValue>
            </DataListItem>
            <DataListItem>
              <DataListItemLabel>Standing</DataListItemLabel>
              <DataListItemValue>
                <Status>
                  <StatusIndicator tone="alarm" /> Owes a book
                </Status>
              </DataListItemValue>
            </DataListItem>
          </DataList>
          <Meter value={3} max={5}>
            <MeterLabel>On loan</MeterLabel>
            <MeterValue />
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        </CardContent>
        <CardFooter>
          <ProgressRing value={3} max={5} segments={5} aria-label="Books read">
            3/5
          </ProgressRing>
          <ProgressRing size="seal" value={62} mark={80} aria-label="Pages read">
            62%
          </ProgressRing>
        </CardFooter>
      </Card>

      <ChipGroup aria-label="Shelves" defaultValue={['a']}>
        <Chip value="a">
          Shelf A <ChipCount>12</ChipCount>
        </Chip>
        <Chip value="c">
          Shelf C <ChipCount>4</ChipCount>
        </Chip>
      </ChipGroup>

      <RowList>
        <Row>
          <IconTile>§</IconTile>
          <RowBody>
            <RowTitle>House rules</RowTitle>
          </RowBody>
          <RowEnd>2 pages</RowEnd>
        </Row>
        <Row>
          <IconTile>¶</IconTile>
          <RowBody>
            <RowTitle>Opening hours</RowTitle>
          </RowBody>
          <RowEnd>1 page</RowEnd>
        </Row>
      </RowList>

      <Message>
        <MessageHeader>Front desk</MessageHeader>
        <MessageBubble>Your reservation is on the shelf.</MessageBubble>
      </Message>
      <Message layout="reply">
        <MessageBubble>Thank you, I will come on Friday.</MessageBubble>
      </Message>

      <Progress value={40}>
        <ProgressLabel>Catalogue, sorted so far</ProgressLabel>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>

      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>Shelf mark</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent aria-label="Shelf mark">{'F 27 / BAK / 2'}</CodeBlockContent>
      </CodeBlock>

      <Empty>
        <EmptyHeader>
          <EmptyTitle>No fines</EmptyTitle>
          <EmptyDescription>Nothing to pay this month.</EmptyDescription>
        </EmptyHeader>
      </Empty>

      <TextSkeleton lines={2} />
    </>
  );
}
