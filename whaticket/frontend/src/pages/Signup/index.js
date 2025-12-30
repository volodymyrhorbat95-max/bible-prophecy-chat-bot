import React, { useState, useEffect } from "react";
import qs from 'query-string';
import * as Yup from "yup";
import { useHistory } from "react-router-dom";
import usePlans from "../../hooks/usePlans";
import { Link as RouterLink } from "react-router-dom";
import { toast } from "react-toastify";
import { Formik, Form, Field } from "formik";
import {
    IconButton,
    InputAdornment,
    TextField,
    Button,
    Grid,
    Box,
    Typography,
    Container,
    CssBaseline,
    InputLabel,
    MenuItem,
    Select,
    FormControlLabel,
    Checkbox,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
} from "@material-ui/core";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import SaveIcon from '@mui/icons-material/Save';
import LoginIcon from '@mui/icons-material/Login';
import { makeStyles } from "@material-ui/core/styles";
import { i18n } from "../../translate/i18n";
import { openApi } from "../../services/api";
import toastError from "../../errors/toastError";
import moment from "moment";
import logo from "../../assets/logo.png";
import bk from "../../assets/bk.png";
import ReactInputMask from 'react-input-mask';
import Link from "@material-ui/core/Link";
import { versionSystem } from "../../../package.json";
import { nomeEmpresa } from "../../../package.json";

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

const Copyright = () => {
    return (
      <Typography variant="body2" color="textSecondary" align="center" style={{ marginTop: "-21px" }}>
        © {new Date().getFullYear()}
        {" - "}
        <Link color="inherit" href="#">
          { nomeEmpresa } - v { versionSystem }
        </Link>
        {"."}
      </Typography>
    );
};

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100vw",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  imageContainer: {
    flex: 1,
    backgroundColor: "#444198",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  imageWrapper: {
    textAlign: "center",
  },
  image: {
    maxWidth: "100%",
    maxHeight: "100%",
    borderRadius: "8px",
    animation: "$float 6s ease-in-out infinite",
  },
  paper: {
    backgroundColor: "#fafafa",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "55px 30px",
    borderRadius: "12.5px",
    maxWidth: "400px",
    width: "100%",
  },
  form: {
    width: "100%",
    marginTop: theme.spacing(1),
  },
  submit: {
    borderRadius: 0,
    margin: 1,
    boxShadow: "none",
    backgroundColor: "#75bfe6",
    color: "white",
    fontSize: "12px",
  },
  logo: {
    marginBottom: theme.spacing(4),
    width: "220px",
    height: "auto",
  },
  textField: {
    marginTop: theme.spacing(0.5),
    marginBottom: theme.spacing(0.5),
  },
  inputLabel: {
    marginBottom: theme.spacing(0.5),
  },

  "@keyframes float": {
    "0%, 100%": {
      transform: "translateY(0)",
    },
    "50%": {
      transform: "translateY(-20px)",
    },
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
    const [agreeToTerms, setAgreeToTerms] = useState(false);
    const [termsModalOpen, setTermsModalOpen] = useState(false);
    const [successModalOpen, setSuccessModalOpen] = useState(false);
    const classes = useStyles();
    const history = useHistory();
    const { getPlanList } = usePlans();
    const [loading, setLoading] = useState(false);
    let companyId = null;

    const [open, setOpen] = useState(false);

    const handleOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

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
            
            // Filtra os planos onde isPublic é true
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
            setSuccessModalOpen(true); // Abre a modal de sucesso
        } catch (err) {
            toastError(err);
        }
    };

    const handleOpenTermsModal = () => {
        setTermsModalOpen(true);
    };

    const handleCloseTermsModal = () => {
        setTermsModalOpen(false);
    };

    const handleCloseSuccessModal = () => {
        setSuccessModalOpen(false);
        history.push("/login"); // Redireciona para a página de login
    };

    return (
        <div className={classes.root}>
            <Grid container>
                <Grid item xs={12} md={6} className={classes.imageContainer}>
                    <div className={classes.imageWrapper}>
                        <img src={bk} alt="Background" className={classes.image} />
                    </div>
                </Grid>

                <Grid item xs={12} md={6} container alignItems="center" justifyContent="center">
                    <Container component="main" maxWidth="xs">
                        <CssBaseline />
                        <div className={classes.paper}>
                            <img src={logo} alt="Logo da Empresa" className={classes.logo} />
                            <Typography component="h1" variant="h5">
                                {i18n.t("signup.title")}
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
                                        <Grid container spacing={1}>
                                            <Grid item xs={12}>
                                                <InputLabel htmlFor="companyName" className={classes.inputLabel}>
                                                    {i18n.t("signup.form.company")}
                                                </InputLabel>
                                                <Field
                                                    as={TextField}
                                                    variant="outlined"
                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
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
                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
                                                <InputLabel htmlFor="email" className={classes.inputLabel}>
                                                    {i18n.t("signup.form.email")}
                                                </InputLabel>
                                                <Field
                                                    as={TextField}
                                                    variant="outlined"
                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
                                                <InputLabel htmlFor="password" className={classes.inputLabel}>
                                                    {i18n.t("signup.form.password")}
                                                </InputLabel>
                                                <Field
                                                    as={TextField}
                                                    variant="outlined"
                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
                                                <InputLabel htmlFor="confirmPassword" className={classes.inputLabel}>
                                                    Confirme a Senha
                                                </InputLabel>
                                                <Field
                                                    as={TextField}
                                                    variant="outlined"
                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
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
                                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
                                                <InputLabel htmlFor="plan-selection" className={classes.inputLabel}>
                                                    Plano
                                                </InputLabel>
                                                <Field
                                                    as={Select}
                                                    variant="outlined"
                                                    margin="dense"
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
                                            </Grid>
                                            <Grid item xs={12}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={agreeToTerms}
                                                            onChange={(e) => setAgreeToTerms(e.target.checked)}
                                                            name="agreeToTerms"
                                                            color="primary"
                                                        />
                                                    }
                                                    label={
                                                        <span>
                                                            Eu concordo com os {" "}
                                                            <span 
                                                                onClick={handleOpen} 
                                                                style={{ color: "blue", textDecoration: "none", cursor: "pointer" }}
                                                            >
                                                                Termos e Condições
                                                            </span>
                                                        </span>
                                                    }
                                                />
                                                <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
                                                    <DialogTitle>TERMOS DE USO DO SISTEMA KMENU</DialogTitle>
                                                    <DialogContent dividers>
                                                        <p><strong>1. ACEITAÇÃO DOS TERMOS</strong></p>
                                                        <p>1.1. Estes Termos de Uso ("Termos") regem o uso do sistema web KMENU, disponibilizado pela Empresa Core Sistemas de propriedade do programador EURICO JÚNIOR. 1.2. Ao acessar ou utilizar o Sistema, o usuário concorda em cumprir estes Termos. Caso não concorde, deve cessar o uso do Sistema imediatamente.</p>
                                                        <p><strong>2. LICENÇA DE USO</strong></p>
                                                        <p>2.1. O Licenciante concede ao Usuário uma licença limitada, não exclusiva, intransferível e revogável para uso do Sistema de acordo com estes Termos. 2.2. O Usuário não poderá modificar, distribuir, vender, alugar, sublicenciar ou realizar engenharia reversa sobre o Sistema, salvo quando expressamente permitido por lei.</p>
                                                        <p><strong>3. DIREITOS AUTORAIS E PROPRIEDADE INTELECTUAL</strong></p>
                                                        <p>3.1. O Sistema, incluindo código-fonte, design, logotipos e demais conteúdos, é protegido por leis de direitos autorais e outras leis de propriedade intelectual. 3.2. Nenhuma parte do Sistema poderá ser copiada, reproduzida ou utilizada sem a autorização expressa do Licenciante. 3.3. O Licenciante detém todos os direitos, títulos e interesses relacionados ao Sistema.</p>
                                                        <p><strong>4. ACESSO E DISPONIBILIDADE</strong></p>
                                                        <p>4.1. O Licenciante se esforçará para manter o Sistema disponível de forma contínua, mas não garante que o acesso será ininterrupto ou livre de erros. 4.2. O Usuário reconhece que o acesso ao Sistema pode ser temporariamente interrompido para manutenção, atualizações ou fatores externos.</p>
                                                        <p><strong>5. ATUALIZAÇÕES E MODIFICAÇÕES</strong></p>
                                                        <p>5.1. O Licenciante poderá, a seu critério, fornecer atualizações e melhorias no Sistema, sendo que algumas funcionalidades podem ser alteradas ou descontinuadas sem aviso prévio. 5.2. O Usuário deve manter-se informado sobre as atualizações para garantir sua funcionalidade adequada.</p>
                                                        <p><strong>6. RESPONSABILIDADES DO USUÁRIO</strong></p>
                                                        <p>6.1. O Usuário se compromete a utilizar o Sistema de forma lícita e em conformidade com estes Termos. 6.2. O Licenciante não se responsabiliza por qualquer dano decorrente do uso indevido do Sistema pelo Usuário. 6.3. O Usuário é responsável por manter a segurança de suas credenciais de acesso e por todas as atividades realizadas em sua conta.</p>
                                                        <p><strong>7. LIMITAÇÃO DE RESPONSABILIDADE</strong></p>
                                                        <p>7.1. O Sistema é fornecido, com garantias de uso e funcionalidades, expressas ou implícitas. 7.2. O Licenciante não será responsável por quaisquer danos diretos, indiretos, incidentais ou consequentes resultantes do uso ou impossibilidade de uso do Sistema.</p>
                                                        <p><strong>8. CONTATO</strong></p>
                                                        <p>Para dúvidas ou esclarecimentos, o Usuário pode entrar em contato com o Licenciante pelo e-mail <strong>euricotecnologia@gmail.com</strong> ou pelo Whatsapp <strong><a href="https://wa.me/5519971395449" target="_blank" rel="noopener noreferrer">+55 19971395449</a></strong>.</p>                    
                                                        <p><em>Última atualização: 07-02-2025</em></p>
                                                    </DialogContent>
                                                    <DialogActions>
                                                        <Button onClick={handleClose} color="primary">Fechar</Button>
                                                    </DialogActions>
                                                </Dialog>
                                            </Grid>
                                            <Grid container spacing={0}>
                                                <Grid item xs={12}>
                                                    <Button
                                                        type="submit"
                                                        fullWidth
                                                        variant="contained"
                                                        startIcon={<SaveIcon />}
                                                        color="primary"
                                                        style={customStyle2}
                                                        className={classes.submit}
                                                        disabled={!agreeToTerms || isSubmitting}
                                                    >
                                                        {i18n.t("signup.buttons.submit")}
                                                    </Button>
                                                </Grid>
                                                <Grid item xs={12}>
                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        startIcon={<LoginIcon />}
                                                        component={RouterLink}
                                                        style={customStyle}
                                                        to="/login"
                                                    >
                                                        {i18n.t("signup.buttons.login")}
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                    </Form>
                                )}
                            </Formik>
                            <Box mt={8}><Copyright /></Box>
                        </div>
                    </Container>
                </Grid>
            </Grid>

            {/* Modal de Sucesso */}
            <Dialog open={successModalOpen} onClose={handleCloseSuccessModal}>
                <DialogTitle style={{ backgroundColor: "#4caf50", color: "white" }}>
                    Cadastro Realizado com Sucesso!
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Seu cadastro foi realizado com sucesso. Agora você pode fazer login e começar a usar o sistema.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseSuccessModal} color="primary" autoFocus>
                        Fazer Login
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default SignUp;