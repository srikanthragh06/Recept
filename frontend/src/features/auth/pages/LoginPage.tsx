import { startGoogleLogin } from "../google";

export default function LoginPage() {
    return (
        <>
            <h1>Log in</h1>
            <button onClick={startGoogleLogin}>Continue with Google</button>
        </>
    );
}
