export interface WelcomeData {
  welcome: string;
  title: string;
  description: string;
}

export interface AuthContextType {
  setWelcome: React.Dispatch<React.SetStateAction<WelcomeData>>;
}

export interface RegisterFieldType{
    name:string,
    email:string,
    dateOfBirth:string,
    gender:"male"|"female"
    password:string,
    rePassword:string
}

export interface LoginFieldType {
  email: string;
  password: string;
}