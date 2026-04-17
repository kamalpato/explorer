import { buildApplication } from "./composition-root";

const port = Number(process.env.PORT ?? 3000);
const { app } = buildApplication();

app.listen(port);

console.log(`API listening on http://localhost:${port}`);
