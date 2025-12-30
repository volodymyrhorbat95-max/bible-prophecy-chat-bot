import React, { useState, useContext, useEffect } from "react";
import { Link as RouterLink, useHistory } from "react-router-dom";
import Button from "@material-ui/core/Button";
import CssBaseline from "@material-ui/core/CssBaseline";
import TextField from "@material-ui/core/TextField";
import Link from "@material-ui/core/Link";
import Grid from "@material-ui/core/Grid";
import Box from "@material-ui/core/Box";
import Typography from "@material-ui/core/Typography";
import { makeStyles } from "@material-ui/core/styles";
import Container from "@material-ui/core/Container";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import ColorModeContext from "../../layout/themeContext";
import { versionSystem } from "../../../package.json";
import { nomeEmpresa } from "../../../package.json";
import useSettings from "../../hooks/useSettings";
import IconButton from "@material-ui/core/IconButton";
import Brightness4Icon from "@material-ui/icons/Brightness4";
import Brightness7Icon from "@material-ui/icons/Brightness7";
import { Checkbox, FormControlLabel, LinearProgress } from "@mui/material";
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import AddIcon from '@mui/icons-material/Add';
import LoginIcon from '@mui/icons-material/Login';
import { Helmet } from "react-helmet";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";
import InputAdornment from "@material-ui/core/InputAdornment";
import Dialog from "@material-ui/core/Dialog";
import Grow from "@mui/material/Grow";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import DialogTitle from "@material-ui/core/DialogTitle";
import bk from "../../assets/bklogin.png";

import FacebookIcon from '@mui/icons-material/Facebook'; // Ícone do Facebook
import YouTubeIcon from '@mui/icons-material/YouTube'; // Ícone do YouTube

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Grow ref={ref} {...props} />;
});

const handleRedirect = () => {
  window.open("https://wa.me/5519971395449", "_blank");
};

const Copyright = () => {
  return (
    <Typography variant="body2" color="textSecondary" align="center" style={{ marginTop: "-21px" }}>
      © {new Date().getFullYear()}
      {" - "}
      <Link color="inherit" href="#">
        {nomeEmpresa} - v {versionSystem}
      </Link>
      {"."}
    </Typography>
  );
};

const suporte = () => {
  return (
    <Typography variant="body2" color="textSecondary" align="center" style={{ marginTop: "-21px" }}>
      {new Date().getFullYear()}
      {" - "}
      <Link color="inherit" href="#">
        {suporte}
      </Link>
      {"."}
    </Typography>
  );
};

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
  backgroundColor: "#444198",
  color: "white",
  fontSize: "12px",
};

const customStyle3 = {
  borderRadius: 0,
  margin: 1,
  boxShadow: "none",
  backgroundColor: "#4ec24e",
  color: "white",
  fontSize: "12px",
};

const Stylefacebook = {
  borderRadius: 0,
  margin: 1,
  boxShadow: "none",
  backgroundColor: "#5664af",
  color: "white",
  fontSize: "12px",
};

const Styleyoutube = {
  borderRadius: 0,
  margin: 1,
  boxShadow: "none",
  backgroundColor: "#ce6060",
  color: "white",
  fontSize: "12px",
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
    animation: "$float 6s ease-in-out infinite", // Aplicando a animação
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
  logoImg: {
    width: "100%",
    maxWidth: "350px",
    height: "auto",
    maxHeight: "120px",
    margin: "0 auto",
    content:
      "url(" +
      (theme.mode === "light"
        ? theme.calculatedLogoLight()
        : theme.calculatedLogoDark()) +
      ")",
  },
  passwordStrengthBar: {
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),
  },
  passwordStrengthText: {
    marginTop: theme.spacing(1),
    fontSize: '0.75rem',
  },
  socialButtons: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginTop: theme.spacing(2),
  },
  // Definição da animação
  "@keyframes float": {
    "0%, 100%": {
      transform: "translateY(0)",
    },
    "50%": {
      transform: "translateY(-20px)",
    },
  },
}));

const calculatePasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 8) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/[a-z]/.test(password)) strength += 1;
  if (/[0-9]/.test(password)) strength += 1;
  if (/[^A-Za-z0-9]/.test(password)) strength += 1;
  return strength;
};

const Login = () => {
  const classes = useStyles();
  const history = useHistory();
  const { colorMode } = useContext(ColorModeContext);
  const { appLogoFavicon, appName, mode } = colorMode;
  const [user, setUser] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [allowSignup, setAllowSignup] = useState(false);
  const { getPublicSetting } = useSettings();
  const { handleLogin } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);

  const handleChangeInput = (name, value) => {
    setUser({ ...user, [name]: value });
    if (name === "password") {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const handlSubmit = (e) => {
    e.preventDefault();
    if (passwordStrength <= 2) {
      setOpenDialog(true);
    } else {
      handleLogin(user);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleProceed = () => {
    setOpenDialog(false);
    handleLogin(user);
  };

  const handleChangePassword = () => {
    setOpenDialog(false);
    history.push("/change-password");
  };

  useEffect(() => {
    getPublicSetting("allowSignup")
      .then((data) => {
        setAllowSignup(data === "enabled");
      })
      .catch((error) => {
        console.log("Error reading setting", error);
      });
  }, []);

  const getPasswordStrengthColor = (strength) => {
    if (strength <= 2) return "#f44336";
    if (strength <= 4) return "#ff9800";
    return "#4caf50";
  };

  return (
    <>
      <Helmet>
        <title>{appName || "CHATPAGEPRO"}</title>
        <link rel="icon" href={appLogoFavicon || "/default-favicon.ico"} />
      </Helmet>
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
                <div>
                  <img className={classes.logoImg} alt="logo" />
                </div>
                <form className={classes.form} noValidate onSubmit={handlSubmit}>
                  <TextField
                    variant="outlined"
                    margin="dense"
                    required
                    fullWidth
                    id="email"
                    label={i18n.t("login.form.email")}
                    name="email"
                    value={user.email}
                    onChange={(e) =>
                      handleChangeInput(e.target.name, e.target.value.toLowerCase())
                    }
                    autoComplete="email"
                    autoFocus
                    InputProps={{
                      style: {
                        backgroundColor: "#e3f2fd",
                        borderRadius: "8px",
                        color: "#0d47a1",
                      },
                    }}
                    InputLabelProps={{
                      style: {
                        color: "#0d47a1",
                        fontWeight: "bold",
                      },
                    }}
                  />
                  <TextField
                    variant="outlined"
                    margin="dense"
                    required
                    fullWidth
                    name="password"
                    label={i18n.t("login.form.password")}
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={user.password}
                    onChange={(e) =>
                      handleChangeInput(e.target.name, e.target.value)
                    }
                    autoComplete="current-password"
                    InputProps={{
                      style: {
                        backgroundColor: "#e8f5e9",
                        borderRadius: "8px",
                        color: "#1b5e20",
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                          >
                            {showPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    InputLabelProps={{
                      style: {
                        color: "#1b5e20",
                        fontWeight: "bold",
                      },
                    }}
                  />
                  <LinearProgress
                    className={classes.passwordStrengthBar}
                    variant="determinate"
                    value={(passwordStrength / 5) * 100}
                    style={{ backgroundColor: getPasswordStrengthColor(passwordStrength) }}
                  />
                  <Typography variant="body2" className={classes.passwordStrengthText}>
                    {passwordStrength <= 2 && "Senha fraca"}
                    {passwordStrength > 2 && passwordStrength <= 4 && "Senha média"}
                    {passwordStrength > 4 && "Senha forte"}
                  </Typography>
                  <Grid container justify="flex-end">
                    <Grid item xs={6} style={{ textAlign: "right" }}>
                      <Link component={RouterLink} to="/forgetpsw" variant="body2">
                        Esqueceu sua senha?
                      </Link>
                    </Grid>
                  </Grid>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={user.rememberMe}
                        onChange={(e) =>
                          handleChangeInput("rememberMe", e.target.checked)
                        }
                        color="primary"
                      />
                    }
                    label="Lembre-se de mim"
                  />
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    color="primary"
                    style={customStyle2}
                    className={classes.submit}
                    startIcon={<LoginIcon />}
                  >
                    {i18n.t("login.buttons.submit")}
                  </Button>
                  <Button
                    fullWidth
                    variant="contained"
                    component={RouterLink}
                    style={customStyle}
                    to="/signup"
                    startIcon={<AddIcon />}
                  >
                    {i18n.t("login.buttons.register")}
                  </Button>
                  <Button
                    type="button"
                    fullWidth
                    variant="contained"
                    color="primary"
                    style={customStyle3}
                    className={classes.submit}
                    onClick={handleRedirect}
                    startIcon={<WhatsAppIcon />}
                  >
                    {i18n.t("Dúvidas ? chame no Whatsapp")}
                  </Button>
                  {allowSignup && (
                    <Grid container>
                      <Grid item>
                        <Link
                          fullWidth
                          variant="contained"
                          component={RouterLink}
                          style={customStyle}
                          to="/signup"
                        >
                          {i18n.t("login.buttons.register")}
                        </Link>
                      </Grid>
                    </Grid>
                  )}
                </form>

                <div className={classes.socialButtons}>
                  <Button
                    variant="contained"
                    style={Stylefacebook}
                    startIcon={<FacebookIcon />}
                    onClick={() => window.open("https://www.facebook.com/profile.php?id=100080406980835", "_blank")}
                  >
                    Facebook
                  </Button>
                  <Button
                    variant="contained"
                    style={Styleyoutube}
                    startIcon={<YouTubeIcon />}
                    onClick={() => window.open("https://www.youtube.com/@coresistemas2308/videos", "_blank")}
                  >
                    YouTube
                  </Button>
                </div>

                <Box mt={8}><Copyright /></Box>
              </div>
            </Container>
          </Grid>
        </Grid>
      </div>
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Senha com segurança baixa"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Sua senha atual tem um nível de segurança baixo. Recomendamos que você altere sua senha para uma mais segura. Deseja prosseguir com o login ou alterar sua senha agora?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleProceed} color="primary">
            Prosseguir com o login
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Login;