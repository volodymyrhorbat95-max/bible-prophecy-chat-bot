import React, { useState, useEffect, useContext } from "react";
import * as Yup from "yup";
import { Formik, Form, Field } from "formik";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";
import Button from "@material-ui/core/Button";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogTitle from "@material-ui/core/DialogTitle";
import CircularProgress from "@material-ui/core/CircularProgress";
import { Colorize } from "@material-ui/icons";
import { ColorBox } from "material-ui-color";
import { i18n } from "../../translate/i18n";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import { FormControl, IconButton, InputAdornment, InputLabel, MenuItem, Select } from "@material-ui/core";
import { Grid } from "@material-ui/core";
import CancelIcon from "@mui/icons-material/Cancel";
import SaveIcon from "@mui/icons-material/Save";

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    flexWrap: "wrap",
  },
  dialogPaper: {
    borderRadius: "15px",
    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.2)",
    background: "linear-gradient(145deg, #ffffff, #f0f0f0)",
    minWidth: "500px",
    maxWidth: "800px",
  },
  dialogTitle: {
    background: "#437db5",
    color: "white",
    padding: "16px 24px",
    borderRadius: "15px 15px 0 0",
    textAlign: "center",
    fontSize: "1.5rem",
    fontWeight: "bold",
  },
  dialogContent: {
    padding: "24px",
  },
  dialogActions: {
    padding: "16px 24px",
    borderTop: "1px solid #e0e0e0",
    background: "#f5f5f5",
    borderRadius: "0 0 15px 15px",
  },
  multFieldLine: {
    display: "flex",
    "& > *:not(:last-child)": {
      marginRight: theme.spacing(1),
    },
  },
  btnWrapper: {
    position: "relative",
  },
  buttonProgress: {
    color: green[500],
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -12,
    marginLeft: -12,
  },
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
  },
  colorAdorment: {
    width: 20,
    height: 20,
  },
  cancelButton: {
    backgroundColor: "#db6565",
    color: "white",
    boxShadow: "none",
    borderRadius: "0",
  },
  saveButton: {
    backgroundColor: "#437db5",
    color: "white",
    boxShadow: "none",
    borderRadius: "0",
  },
}));

const TagSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, "Mensagem muito curta")
    .required("Obrigatório"),
});

const TagModal = ({ open, onClose, tagId, kanban }) => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const [colorPickerModalOpen, setColorPickerModalOpen] = useState(false);
  const [lanes, setLanes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLane, setSelectedLane] = useState([]);
  const [selectedRollbackLane, setSelectedRollbackLane] = useState([]);

  const initialState = {
    name: "",
    color: getRandomHexColor(),
    kanban: kanban,
    timeLane: 0,
    nextLaneId: 0,
    greetingMessageLane: "",
    rollbackLaneId: 0,
  };

  const [tag, setTag] = useState(initialState);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => {
      const fetchTags = async () => {
        try {
          const { data } = await api.get("/tags/", {
            params: { kanban: 1, tagId },
          });
          setLanes(data.tags);
        } catch (err) {
          toastError(err);
        }
      };
      fetchTags();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, []);

  useEffect(() => {
    try {
      (async () => {
        if (!tagId) return;

        const { data } = await api.get(`/tags/${tagId}`);
        setTag((prevState) => {
          return { ...prevState, ...data };
        });
        if (data.nextLaneId) {
          setSelectedLane(data.nextLaneId);
        }
        if (data.rollbackLaneId) {
          setSelectedRollbackLane(data.rollbackLaneId);
        }
      })();
    } catch (err) {
      toastError(err);
    }
  }, [tagId, open]);

  const handleClose = () => {
    setTag(initialState);
    setColorPickerModalOpen(false);
    onClose();
  };

  const handleSaveTag = async (values) => {
    const tagData = {
      ...values,
      userId: user?.id,
      kanban: kanban,
      nextLaneId: selectedLane || null,
      rollbackLaneId: selectedRollbackLane || null,
    };

    try {
      if (tagId) {
        await api.put(`/tags/${tagId}`, tagData);
      } else {
        await api.post("/tags", tagData);
      }
      toast.success(
        kanban === 0
          ? `${i18n.t("tagModal.success")}`
          : `${i18n.t("tagModal.successKanban")}`
      );
    } catch (err) {
      toastError(err);
    }
    handleClose();
  };

  function getRandomHexColor() {
    const red = Math.floor(Math.random() * 256);
    const green = Math.floor(Math.random() * 256);
    const blue = Math.floor(Math.random() * 256);
    return `#${red.toString(16).padStart(2, "0")}${green
      .toString(16)
      .padStart(2, "0")}${blue.toString(16).padStart(2, "0")}`;
  }

  return (
    <div className={classes.root}>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        scroll="paper"
        classes={{ paper: classes.dialogPaper }}
      >
        <DialogTitle className={classes.dialogTitle}>
          {tagId
            ? kanban === 0
              ? `${i18n.t("tagModal.title.edit")}`
              : `${i18n.t("tagModal.title.editKanban")}`
            : kanban === 0
            ? `${i18n.t("tagModal.title.add")}`
            : `${i18n.t("tagModal.title.addKanban")}`}
        </DialogTitle>
        <Formik
          initialValues={tag}
          enableReinitialize={true}
          validationSchema={TagSchema}
          onSubmit={(values, actions) => {
            setTimeout(() => {
              handleSaveTag(values);
              actions.setSubmitting(false);
            }, 400);
          }}
        >
          {({ touched, errors, isSubmitting, values }) => (
            <Form>
              <DialogContent className={classes.dialogContent}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Field
                      as={TextField}
                      label={i18n.t("tagModal.form.name")}
                      name="name"
                      error={touched.name && Boolean(errors.name)}
                      helperText={touched.name && errors.name}
                      variant="outlined"
                      margin="dense"
                      onChange={(e) =>
                        setTag((prev) => ({ ...prev, name: e.target.value }))
                      }
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Field
                      as={TextField}
                      fullWidth
                      label={i18n.t("tagModal.form.color")}
                      name="color"
                      id="color"
                      error={touched.color && Boolean(errors.color)}
                      helperText={touched.color && errors.color}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <div
                              style={{ backgroundColor: values.color }}
                              className={classes.colorAdorment}
                            ></div>
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <IconButton
                            size="small"
                            color="default"
                            onClick={() =>
                              setColorPickerModalOpen(!colorPickerModalOpen)
                            }
                          >
                            <Colorize style={{ color: "#437db5" }} />
                          </IconButton>
                        ),
                      }}
                      variant="outlined"
                      margin="dense"
                    />
                    {colorPickerModalOpen && (
                      <div>
                        <ColorBox
                          disableAlpha={true}
                          hslGradient={false}
                          style={{ margin: "20px auto 0" }}
                          value={tag.color}
                          onChange={(val) => {
                            setTag((prev) => ({
                              ...prev,
                              color: `#${val.hex}`,
                            }));
                          }}
                        />
                      </div>
                    )}
                  </Grid>
                  {kanban === 1 && (
                    <>
                      <Grid item xs={12} md={6}>
                        <Field
                          as={TextField}
                          label={i18n.t("tagModal.form.timeLane")}
                          name="timeLane"
                          error={touched.timeLane && Boolean(errors.timeLane)}
                          helperText={touched.timeLane && errors.timeLane}
                          variant="outlined"
                          margin="dense"
                          onChange={(e) =>
                            setTag((prev) => ({
                              ...prev,
                              timeLane: e.target.value,
                            }))
                          }
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl
                          variant="outlined"
                          margin="dense"
                          fullWidth
                          className={classes.formControl}
                        >
                          <InputLabel id="nextLaneId-label">
                            {i18n.t("tagModal.form.nextLaneId")}
                          </InputLabel>
                          <Field
                            as={Select}
                            label={i18n.t("tagModal.form.nextLaneId")}
                            labelId="nextLaneId-label"
                            id="nextLaneId"
                            name="nextLaneId"
                            error={touched.nextLaneId && Boolean(errors.nextLaneId)}
                            value={selectedLane}
                            onChange={(e) => setSelectedLane(e.target.value || null)}
                          >
                            <MenuItem value={null}>&nbsp;</MenuItem>
                            {lanes.map((lane) => (
                              <MenuItem key={lane.id} value={lane.id}>
                                {lane.name}
                              </MenuItem>
                            ))}
                          </Field>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12}>
                        <Field
                          as={TextField}
                          label={i18n.t("tagModal.form.greetingMessageLane")}
                          name="greetingMessageLane"
                          rows={5}
                          multiline
                          error={
                            touched.greetingMessageLane &&
                            Boolean(errors.greetingMessageLane)
                          }
                          helperText={
                            touched.greetingMessageLane && errors.greetingMessageLane
                          }
                          variant="outlined"
                          margin="dense"
                          onChange={(e) =>
                            setTag((prev) => ({
                              ...prev,
                              greetingMessageLane: e.target.value,
                            }))
                          }
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <FormControl
                          variant="outlined"
                          margin="dense"
                          fullWidth
                          className={classes.formControl}
                        >
                          <InputLabel id="rollbackLaneId-label">
                            {i18n.t("tagModal.form.rollbackLaneId")}
                          </InputLabel>
                          <Field
                            as={Select}
                            label={i18n.t("tagModal.form.rollbackLaneId")}
                            labelId="rollbackLaneId-label"
                            id="rollbackLaneId"
                            name="rollbackLaneId"
                            error={
                              touched.rollbackLaneId && Boolean(errors.rollbackLaneId)
                            }
                            value={selectedRollbackLane}
                            onChange={(e) => setSelectedRollbackLane(e.target.value)}
                          >
                            <MenuItem value={null}>&nbsp;</MenuItem>
                            {lanes.map((lane) => (
                              <MenuItem key={lane.id} value={lane.id}>
                                {lane.name}
                              </MenuItem>
                            ))}
                          </Field>
                        </FormControl>
                      </Grid>
                    </>
                  )}
                </Grid>
              </DialogContent>
              <DialogActions className={classes.dialogActions}>
                <Button
                  onClick={handleClose}
                  startIcon={<CancelIcon />}
                  style={{
                  color: "white",
                  backgroundColor: "#db6565",
                  boxShadow: "none",
                  borderRadius: 0,
                  fontSize: "12px",
                  }}
                  disabled={isSubmitting}
                  variant="contained"
                >
                  {i18n.t("tagModal.buttons.cancel")}
                </Button>
                <Button
                  type="submit"
                  startIcon={<SaveIcon />}
                  style={{
                  color: "white",
                  backgroundColor: "#437db5",
                  boxShadow: "none",
                  borderRadius: 0,
                  fontSize: "12px",
                  }}
                  disabled={isSubmitting}
                  variant="contained"
                >
                  {tagId
                    ? `${i18n.t("tagModal.buttons.okEdit")}`
                    : `${i18n.t("tagModal.buttons.okAdd")}`}
                  {isSubmitting && (
                    <CircularProgress
                      size={24}
                      className={classes.buttonProgress}
                    />
                  )}
                </Button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </div>
  );
};

export default TagModal;