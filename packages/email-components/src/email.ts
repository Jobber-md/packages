/** A letter as a mailer sends it: the subject and the two bodies. */
export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}
