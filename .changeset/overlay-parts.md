---
'@jobber-space/components': patch
---

The parts every overlay asks for:

- `DialogCloseButton`, `DrawerCloseButton`, `PopoverCloseButton`: the × in the top end corner ("Close" unless named), written last in the content; the header beside it leaves its room.
- `AlertDialogCancel`: the declining answer, an outline button, "Cancel" unless given its text. DiscardChanges uses it.
- `DrawerHeader` and `DrawerFooter` (the footer at the sheet's end), `PopoverHeader` and `PopoverFooter`, as Dialog's. Their looks are shared recipes (`popupHeader`, `popupFooter`, `popupClose`).
- `Pagination` and `PaginationList` without children draw the list: Previous, the pages with an ellipsis for each gap, Next.
