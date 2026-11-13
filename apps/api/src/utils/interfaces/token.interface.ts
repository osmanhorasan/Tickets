interface Token {
    id: string;
    role: string;
    iat?: number;
    exp?: number;
}

export default Token;
