import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

interface Carro {
  id: string;
  modelo: string;
  marca: string;
  ano: number;
  preco: number;
}

const app = express();
app.use(cors());
app.use(express.json());


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const jsonPath = path.join(__dirname, "src", "carros.json");
let carros: Carro[] = [];

try {
  const raw = fs.readFileSync(jsonPath, "utf8");
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) {
    carros = parsed.map((c: any) => ({
      id: c.id ?? crypto.randomUUID(),
      modelo: String(c.modelo ?? ""),
      marca: String(c.marca ?? ""),
      ano: Number(c.ano ?? 0),
      preco: Number(c.preco ?? 0),
    }));
  } else {
    console.warn("src/carros.json não é um array. inicializando vazio.");
  }
} catch (err) {
  console.warn("Não foi possível ler src/carros.json, inicializando lista vazia.");
}

console.log("carros carregados:", carros.length);

function validarCarro(body: any) {
  const erros: string[] = [];
  if (!body || typeof body !== "object") erros.push("corpo inválido");
  if (!body?.modelo) erros.push("modelo é obrigatório");
  if (!body?.marca) erros.push("marca é obrigatória");
  const ano = Number(body?.ano);
  if (!Number.isInteger(ano) || ano < 1900) erros.push("ano inválido");
  const preco = Number(body?.preco);
  if (!Number.isFinite(preco) || preco < 0) erros.push("preço inválido");
  return { ok: erros.length === 0, erros };
}

app.get("/", (_req: Request, res: Response) => res.send("API de Catálogo de Carros 🚗"));

app.get("/carros", (_req: Request, res: Response) => res.json(carros));

app.post("/carros", (req: Request, res: Response) => {
  const { ok, erros } = validarCarro(req.body);
  if (!ok) return res.status(400).json({ erro: "Campos inválidos", detalhes: erros });

  const novo: Carro = {
    id: crypto.randomUUID(),
    modelo: String(req.body.modelo).trim(),
    marca: String(req.body.marca).trim(),
    ano: Number(req.body.ano),
    preco: Number(req.body.preco),
  };

  carros.push(novo);
  
  res.status(201).json(novo);
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
