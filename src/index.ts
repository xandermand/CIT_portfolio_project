import { app } from "./app.js";
import cors from "cors";

const port = Number(process.env.PORT ?? 3000);

app.use(cors({origin: 'http://localhost:5173' }));

app.listen(port, ()=>{
    console.log(`Listening on http://localhost:${port}`);
})