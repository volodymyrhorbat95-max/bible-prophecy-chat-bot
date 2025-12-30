import React, { useState, useEffect } from "react";
import qs from 'query-string';
import * as Yup from "yup";
import { useHistory } from "react-router-dom";
import usePlans from "../../hooks/usePlans";
import { toast } from "react-toastify";
import { Formik, Form, Field } from "formik";
import {
    IconButton,
    InputAdornment,
    TextField,
    Button,
    Typography,
    Container,
    CssBaseline,
    InputLabel,
    MenuItem,
    Select,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@material-ui/core";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import SaveIcon from '@mui/icons-material/Save';
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import { openApi } from "../../services/api";
import toastError from "../../errors/toastError";
import moment from "moment";
import ReactInputMask from 'react-input-mask';

const customStyle = {
  borderRadius: 0,
  margin: 1,
  boxShadow: "none",
  backgroundColor: "#F78C6B",
  color: "white",
  fontSize: "12px",
};

const customStyle2 = {
  borderRadius: 0,
  margin: 1,
  boxShadow: "none",
  backgroundColor: "#0f65ab",
  color: "white",
  fontSize: "12px",
};

const customStyle3 = {
  borderRadius: 0,
  margin: 1,
  boxShadow: "none",
  backgroundColor: "#0ea17b",
  color: "white",
  fontSize: "12px",
};

const useStyles = makeStyles((theme) => ({
  root: {
    width: "50vw",
    height: "80vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    margin: 0,
    backgroundColor: "#ffffff",
  },
  formContainer: {
    width: "100%",
    maxWidth: "400px",
    padding: theme.spacing(2),
    backgroundColor: "#ffffff",
    borderRadius: theme.shape.borderRadius,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  form: {
    width: "100%",
  },
  textField: {
    marginTop: theme.spacing(0.5),
    marginBottom: theme.spacing(0.5),
    "& .MuiOutlinedInput-root": {
      height: "40px",
    },
  },
  inputLabel: {
    marginBottom: theme.spacing(0.5),
    fontWeight: "bold",
    fontSize: "0.875rem",
  },
  submitButton: {
    width: "100%",
    marginTop: theme.spacing(2),
    backgroundColor: "#0f65ab",
    color: "#ffffff",
    "&:hover": {
      backgroundColor: "#0d47a1",
    },
    height: "40px",
    fontSize: "0.875rem",
  },
  modal: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paper: {
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.shadows[5],
    padding: theme.spacing(4),
    borderRadius: theme.shape.borderRadius,
    outline: 'none',
    textAlign: 'center',
  },
}));

const UserSchema = Yup.object().shape({
    name: Yup.string()
        .min(2, "Muito curto!")
        .max(50, "Muito extenso!")
        .required("Obrigatório"),
    password: Yup.string()
        .min(5, "Muito curto!")
        .max(50, "Muito extenso!")
        .required("Obrigatório"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], "As senhas não são iguais.")
        .required("Por favor, confirme sua senha."),
    email: Yup.string()
        .email("Email inválido")
        .required("Obrigatório"),
});

const SignUp = () => {
    const toggleShowPassword = () => {
        setShowPassword(!showPassword);
    };
    const [showPassword, setShowPassword] = useState(false);
    const classes = useStyles();
    const history = useHistory();
    const { getPlanList } = usePlans();
    const [loading, setLoading] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    let companyId = null;

    const params = qs.parse(window.location.search);
    if (params.companyId !== undefined) {
        companyId = params.companyId;
    }

    const initialState = { name: "", email: "", password: "", phone: "", companyId, companyName: "", planId: "" };
    const [user] = useState(initialState);
    const [plans, setPlans] = useState([]);

    useEffect(() => {
        setLoading(true);
        const fetchData = async () => {
            const planList = await getPlanList();
            const publicPlans = planList.filter(plan => plan.isPublic === true);
            setPlans(publicPlans);
            setLoading(false);
        };
        fetchData();
    }, []);

    const dueDate = moment().add(7, "day").format();
    const handleSignUp = async values => {
        Object.assign(values, { recurrence: "MENSAL" });
        Object.assign(values, { dueDate: dueDate });
        Object.assign(values, { status: "t" });
        Object.assign(values, { campaignsEnabled: true });
        Object.assign(values, { phone: values.phone.replace(/\D/g, '') });
        try {
            await openApi.post("/auth/signup", values);
            setOpenModal(true);
        } catch (err) {
            toastError(err);
        }
    };

    const handleCloseModal = () => {
        setOpenModal(false);
        history.push("/login");
    };

    return (
        <div className={classes.root}>
            <Container component="main" maxWidth="xs" className={classes.formContainer}>
                <CssBaseline />
                <Typography component="h1" variant="h5" align="center" gutterBottom>
                    {i18n.t("CADASTRO DE EMPRESA")}
                </Typography>
                <Formik
                    initialValues={user}
                    enableReinitialize={true}
                    validationSchema={UserSchema}
                    onSubmit={(values, actions) => {
                        setTimeout(() => {
                            handleSignUp(values);
                            actions.setSubmitting(false);
                        }, 400);
                    }}
                >
                    {({ touched, errors, isSubmitting }) => (
                        <Form className={classes.form}>
                            <InputLabel htmlFor="companyName" className={classes.inputLabel}>
                                {i18n.t("signup.form.company")}
                            </InputLabel>
                            <Field
                                as={TextField}
                                variant="outlined"
                                fullWidth
                                id="companyName"
                                error={touched.companyName && Boolean(errors.companyName)}
                                helperText={touched.companyName && errors.companyName}
                                name="companyName"
                                autoComplete="companyName"
                                autoFocus
                                className={classes.textField}
                                InputProps={{
                                    style: {
                                        backgroundColor: "#e3f2fd",
                                        borderRadius: "8px",
                                        color: "#0d47a1",
                                    },
                                }}
                            />

                            <InputLabel htmlFor="name" className={classes.inputLabel}>
                                {i18n.t("signup.form.name")}
                            </InputLabel>
                            <Field
                                as={TextField}
                                autoComplete="name"
                                name="name"
                                error={touched.name && Boolean(errors.name)}
                                helperText={touched.name && errors.name}
                                variant="outlined"
                                fullWidth
                                id="name"
                                className={classes.textField}
                                InputProps={{
                                    style: {
                                        backgroundColor: "#fff3e0",
                                        borderRadius: "8px",
                                        color: "#bf360c",
                                    },
                                }}
                            />

                            <InputLabel htmlFor="email" className={classes.inputLabel}>
                                {i18n.t("signup.form.email")}
                            </InputLabel>
                            <Field
                                as={TextField}
                                variant="outlined"
                                fullWidth
                                id="email"
                                name="email"
                                error={touched.email && Boolean(errors.email)}
                                helperText={touched.email && errors.email}
                                autoComplete="email"
                                className={classes.textField}
                                InputProps={{
                                    style: {
                                        backgroundColor: "#e8f5e9",
                                        borderRadius: "8px",
                                        color: "#1b5e20",
                                    },
                                }}
                            />

                            <InputLabel htmlFor="password" className={classes.inputLabel}>
                                {i18n.t("signup.form.password")}
                            </InputLabel>
                            <Field
                                as={TextField}
                                variant="outlined"
                                required
                                fullWidth
                                name="password"
                                error={touched.password && Boolean(errors.password)}
                                helperText={touched.password && errors.password}
                                type={showPassword ? "text" : "password"}
                                id="password"
                                autoComplete="current-password"
                                className={classes.textField}
                                InputProps={{
                                    style: {
                                        backgroundColor: "#ede7f6",
                                        borderRadius: "8px",
                                        color: "#4a148c",
                                    },
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={toggleShowPassword}
                                            >
                                                {showPassword ? <Visibility /> : <VisibilityOff />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <InputLabel htmlFor="confirmPassword" className={classes.inputLabel}>
                                Confirme a Senha
                            </InputLabel>
                            <Field
                                as={TextField}
                                variant="outlined"
                                required
                                fullWidth
                                name="confirmPassword"
                                error={touched.confirmPassword && Boolean(errors.confirmPassword)}
                                helperText={touched.confirmPassword && errors.confirmPassword}
                                type={showPassword ? "text" : "password"}
                                id="confirmPassword"
                                autoComplete="confirm-password"
                                className={classes.textField}
                                InputProps={{
                                    style: {
                                        backgroundColor: "#ffebee",
                                        borderRadius: "8px",
                                        color: "#b71c1c",
                                    },
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={toggleShowPassword}
                                            >
                                                {showPassword ? <Visibility /> : <VisibilityOff />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <InputLabel htmlFor="phone" className={classes.inputLabel}>
                                {i18n.t("signup.form.phone")}
                            </InputLabel>
                            <Field name="phone">
                                {({ field }) => (
                                    <ReactInputMask {...field} mask="(99) 99999-9999">
                                        {(inputProps) => (
                                            <TextField
                                                {...inputProps}
                                                variant="outlined"
                                                fullWidth
                                                id="phone"
                                                autoComplete="phone"
                                                className={classes.textField}
                                                InputProps={{
                                                    style: {
                                                        backgroundColor: "#f3e5f5",
                                                        borderRadius: "8px",
                                                        color: "#6a1b9a",
                                                    },
                                                }}
                                            />
                                        )}
                                    </ReactInputMask>
                                )}
                            </Field>

                            <InputLabel htmlFor="plan-selection" className={classes.inputLabel}>
                                Plano
                            </InputLabel>
                            <Field
                                as={Select}
                                variant="outlined"
                                fullWidth
                                id="plan-selection"
                                name="planId"
                                required
                                className={classes.textField}
                                style={{
                                    backgroundColor: "#e3f2fd",
                                    borderRadius: "8px",
                                    color: "#0d47a1",
                                }}
                            >
                                {plans.map((plan, key) => (
                                    <MenuItem key={key} value={plan.id}>
                                        {plan.name} - Atendentes: {plan.users} - Conexões: {plan.connections} - Filas:{" "}
                                        {plan.queues} - $ {plan.amount}
                                    </MenuItem>
                                ))}
                            </Field>

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                startIcon={<SaveIcon />}
                                className={classes.submitButton}
                                disabled={isSubmitting}
                                style={customStyle2}
                            >
                                {i18n.t("signup.buttons.submit")}
                            </Button>
                        </Form>
                    )}
                </Formik>
            </Container>

            <Dialog
                open={openModal}
                onClose={handleCloseModal}
                aria-labelledby="modal-title"
                aria-describedby="modal-description"
                className={classes.modal}
            >
                <DialogTitle id="modal-title" style={{ backgroundColor: "#0f65ab", color: "#ffffff" }}>
                    Cadastro Realizado com Sucesso!
                </DialogTitle>
                <DialogContent style={{ backgroundColor: "#ffffff" }}>
                    <Typography variant="h6" id="modal-description" style={{ color: "#0f65ab" }}>
                        Parabéns! Seu cadastro foi realizado com sucesso.
                    </Typography>
                    <Typography variant="body1" style={{ color: "#0f65ab" }}>
                        Agora a Empresa podera acessar sua conta e começar a usar nossa plataforma.
                    </Typography>
                </DialogContent>
                <DialogActions style={{ backgroundColor: "#ffffff" }}>
                    <Button onClick={handleCloseModal} style={{ color: "#0f65ab" }}>
                        Fechar
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default SignUp;