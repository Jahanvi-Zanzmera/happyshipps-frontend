import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/query/use-media-query";
import React from "react";

interface ModalProps {
  content: React.ReactNode;
  title: string;
  modalContent: React.ReactNode;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  cardHeader?: React.ReactNode;
  classes?: {
    card?: string;
    cardContent?: string;
    cardHeader?: string;
  };
}

const Modal: React.FC<ModalProps> = ({
  content,
  title,
  modalContent,
  open,
  setOpen,
  cardHeader,
  classes,
}) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <Card className={classes?.card}>
      {cardHeader && (
        <CardHeader className={classes?.cardHeader}>{cardHeader}</CardHeader>
      )}
      <CardContent className={classes?.cardContent}>
        {content}
        {isDesktop ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-h-[80vh] flex flex-col">
              <DialogHeader className="flex-shrink-0">
                <DialogTitle>{title}</DialogTitle>
              </DialogHeader>
              {modalContent}
            </DialogContent>
          </Dialog>
        ) : (
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerContent className="flex flex-col max-h-[85vh]">
              <DrawerHeader className="text-left">
                <DrawerTitle>{title}</DrawerTitle>
              </DrawerHeader>
              {modalContent}
            </DrawerContent>
          </Drawer>
        )}
      </CardContent>
    </Card>
  );
};

export default Modal;
