'use client';

import { FileTextIcon } from 'lucide-react';

import { Badge } from '@jobber-space/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@jobber-space/components/card';
import { IconTile } from '@jobber-space/components/icon-tile';
import { LinkOverlayLink } from '@jobber-space/components/link-overlay';
import {
  Row,
  RowBody,
  RowEnd,
  RowList,
  RowMedia,
  RowMeta,
  RowTitle,
} from '@jobber-space/components/row-list';

// Invented documents a customer has to sign.
const documents = [
  { id: 'contract', title: 'Service contract', meta: 'PDF · 4 pages', signed: true },
  { id: 'privacy', title: 'Privacy notice', meta: 'PDF · 2 pages', signed: true },
  {
    id: 'annex',
    title: 'Annex 2: prices for the extra services ordered after the first year',
    meta: 'PDF · 6 pages',
    signed: false,
  },
];

export default function Usage() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Documents</CardTitle>
      </CardHeader>
      <CardContent>
        <RowList>
          {documents.map((document) => (
            <Row key={document.id}>
              <RowMedia>
                <IconTile size="sm" variant="soft" tone="primary">
                  <FileTextIcon aria-hidden />
                </IconTile>
              </RowMedia>
              <RowBody>
                <RowTitle>
                  {/* The link covers the row: the whole row opens the document. */}
                  <LinkOverlayLink variant="row" href={`#${document.id}`}>
                    {document.title}
                  </LinkOverlayLink>
                </RowTitle>
                <RowMeta>{document.meta}</RowMeta>
              </RowBody>
              <RowEnd>
                <Badge tone={document.signed ? 'success' : 'warning'}>
                  {document.signed ? 'Signed' : 'To sign'}
                </Badge>
              </RowEnd>
            </Row>
          ))}
        </RowList>
      </CardContent>
    </Card>
  );
}
