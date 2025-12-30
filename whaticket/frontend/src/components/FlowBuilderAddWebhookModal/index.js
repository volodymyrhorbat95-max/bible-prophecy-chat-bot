import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
} from "@mui/material";
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { toast } from "react-toastify";

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    flexWrap: "wrap"
  },
  textField: {
    marginRight: theme.spacing(1),
    flex: 1
  },
  btnWrapper: {
    position: "relative"
  }
}));

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

const FlowBuilderAddWebhookModal = ({ open, onSave, data, onUpdate, close }) => {
  const classes = useStyles();
  const [webhookUrl, setWebhookUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Reset state when modal opens/closes
    if (open) {
      if (data?.data?.webhookUrl) {
        setWebhookUrl(data.data.webhookUrl);
      } else {
        setWebhookUrl("");
      }
      setIsLoading(false);
    }
    
    // Cleanup function
    return () => {
      setWebhookUrl("");
      setIsLoading(false);
    };
  }, [open, data]);

  const handleClose = useCallback(() => {
    setWebhookUrl("");
    setIsLoading(false);
    close();
  }, [close]);

  const handleSaveWebhook = useCallback(async () => {
    if (!webhookUrl) {
      toast.error('Webhook URL is required');
      return;
    }

    if (!isValidUrl(webhookUrl)) {
      toast.error('Please enter a valid URL');
      return;
    }

    try {
      setIsLoading(true);
      const saveData = {
        webhookUrl,
        label: webhookUrl,
      };

      if (open === 'edit' && onUpdate) {
        await onUpdate({
          ...data,
          data: {
            ...data.data,
            ...saveData,
          },
        });
      } else if (open === 'create' && onSave) {
        await onSave(saveData);
      }

      handleClose();
      
    } catch (error) {
      console.error("Error saving webhook:", error);
    } finally {
      
      setIsLoading(false);
      
    }
  }, [webhookUrl, isLoading, open, data, onSave, onUpdate, handleClose]);

  if (!open) return null;

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="sm"
      fullWidth
      disablePortal
    >
      <DialogTitle>
        {open === 'edit' ? 'Edit Webhook URL' : 'Add Webhook URL'}
      </DialogTitle>
      <DialogContent dividers>
        <TextField
          label="Webhook URL"
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value.trim())}
          fullWidth
          variant="outlined"
          disabled={isLoading}
          placeholder="https://example.com/webhook"
          className={classes.textField}
        />
      </DialogContent>
      <DialogActions>
        <Button
          onClick={handleClose}
          disabled={isLoading}
          startIcon={<CancelIcon />}
          sx={{
            color: "white",
            backgroundColor: "#db6565",
            boxShadow: "none",
            borderRadius: 0,
            fontSize: "12px",
            "&:hover": {
              backgroundColor: "#c55a5a"
            }
          }}
        >
          {i18n.t("contactModal.buttons.cancel")}
        </Button>
        <Button
          onClick={handleSaveWebhook}
          disabled={isLoading || !webhookUrl}
          startIcon={<SaveIcon />}
          sx={{
            color: "white",
            backgroundColor: "#437db5",
            boxShadow: "none",
            borderRadius: 0,
            fontSize: "12px",
            "&:hover": {
              backgroundColor: "#3c70a3"
            }
          }}
        >
          {isLoading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            open === 'edit' ? 'Update' : 'Add'
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FlowBuilderAddWebhookModal; 