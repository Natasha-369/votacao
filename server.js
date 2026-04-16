const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();

app.use(cors({
    origin: function(origin, callback) {
        // Permite localhost:3000, file:// (abrir arquivo direto) e sem origin (mobile/apps)
        if (!origin || origin === 'null' || origin.startsWith('http://localhost') || origin.startsWith('file://')) {
            callback(null, true);
        } else {
            callback(new Error('CORS não permitido para esta origem'));
        }
    }
}));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, ".")));

// Conexão com MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // Coloque sua senha do MySQL
  database: "escola"
});

db.connect(err => {
  if (err) {
    console.error("Erro ao conectar ao MySQL:", err);
  } else {
    console.log("Conectado ao MySQL!");
  }
});

// ======================
// Rota para cadastrar aluno
// ======================
app.post("/cadastrar", (req, res) => {
  const { nome, email, idade } = req.body;

  if (!nome || !email || !idade) {
    return res.status(400).send("Todos os campos são obrigatórios!");
  }

  // Verifica se já existe aluno com mesmo email
  const verifica = "SELECT * FROM alunos WHERE email = ?";
  db.query(verifica, [email], (err, results) => {
    if (err) return res.status(500).send("Erro ao consultar banco de dados");

    if (results.length > 0) {
      // Aluno já existe
      return res.status(400).send("Aluno já cadastrado!");
    }

    // Insere o aluno no banco
    const sql = "INSERT INTO alunos (nome, email, idade) VALUES (?, ?, ?)";
    db.query(sql, [nome, email, idade], (err, result) => {
      if (err) return res.status(500).send("Erro ao cadastrar aluno");

      console.log("Aluno cadastrado:", { nome, email, idade });
      res.send("Aluno cadastrado com sucesso!");
    });
  });
});

// ======================
// Rota de login
// ======================
app.post("/login", (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).send("Email é obrigatório");

  const sql = "SELECT * FROM alunos WHERE email = ?";
  db.query(sql, [email], (err, results) => {
    if (err) return res.status(500).send("Erro no servidor");

    if (results.length === 0) return res.status(400).send("Aluno não encontrado");

    // Login bem-sucedido
    res.send("Login realizado com sucesso");
  });
});

// ======================
// Rota para listar todos os alunos (para teste)
// ======================
app.get("/alunos", (req, res) => {
  const sql = "SELECT * FROM alunos";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Erro ao buscar alunos");
    res.json(results);
  });
});

// ======================
// Inicia o servidor
// ======================
app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});

// ======================
// Root / saúde
// ======================
app.get("/", (req, res) => {
  res.send("API votacao rodando. Use /chapas, /votar, /resultados, /cadastrar, /login");
});

// ======================
// Endpoints de votação (chapas + resultados)
// ======================

app.post("/chapas", (req, res) => {
  const { numero, lider, vice, sala } = req.body;
  if (!numero || !lider || !vice || !sala) {
    return res.status(400).send("Todos os campos de chapa são obrigatórios");
  }

  const sql = "INSERT INTO chapas (numero, lider, vice, sala, votos) VALUES (?, ?, ?, ?, 0)";
  db.query(sql, [numero, lider, vice, sala], (err, result) => {
    if (err) return res.status(500).send("Erro ao cadastrar chapa");
    res.send("Chapa cadastrada com sucesso");
  });
});

app.get("/chapas", (req, res) => {
  const sql = "SELECT id, numero, lider, vice, sala, votos FROM chapas ORDER BY numero";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Erro ao buscar chapas");
    res.json(results);
  });
});

app.post("/votar", (req, res) => {
  // Espera { email: string, votos: [numero] } - apenas 1 voto
  const { email, votos: lista } = req.body;

  console.log("Recebida votação:", { email, votos: lista });

  if (!email || !Array.isArray(lista) || lista.length !== 1) {
    console.log("Validação falhou:", { email, lista });
    return res.status(400).send("Envie email do aluno e exatamente 1 chapa para votar");
  }

  // Verifica aluno
  db.query("SELECT id FROM alunos WHERE email = ?", [email], (err, results) => {
    console.log("Consulta aluno:", err, results);
    if (err) {
      console.error("Erro na consulta do aluno:", err);
      return res.status(500).send("Erro ao consultar aluno: " + err.message);
    }
    if (results.length === 0) return res.status(400).send("Aluno não encontrado");

    const alunoId = results[0].id;
    const numeroChapa = lista[0];

    console.log("Aluno encontrado, ID:", alunoId, "Chapa:", numeroChapa);

    // Verifica se aluno já votou
    db.query("SELECT * FROM votos WHERE aluno_id = ?", [alunoId], (err2, rows) => {
      console.log("Consulta votos:", err2, rows);
      if (err2) {
        console.error("Erro ao verificar votos:", err2);
        return res.status(500).send("Erro ao verificar votos do aluno: " + err2.message);
      }
      if (rows.length > 0) return res.status(400).send("Aluno já votou");

      // Verifica se chapa existe
      db.query("SELECT id FROM chapas WHERE numero = ?", [numeroChapa], (err3, chapaResults) => {
        console.log("Consulta chapa:", err3, chapaResults);
        if (err3) {
          console.error("Erro ao verificar chapa:", err3);
          return res.status(500).send("Erro ao verificar chapa: " + err3.message);
        }
        if (chapaResults.length === 0) return res.status(400).send("Chapa não encontrada");

        // Insere voto
        db.query("INSERT INTO votos (aluno_id, chapa_numero) VALUES (?, ?)", [alunoId, numeroChapa], (err4) => {
          console.log("Insert voto:", err4);
          if (err4) {
            console.error("Erro ao registrar voto:", err4);
            return res.status(500).send("Erro ao registrar voto: " + err4.message);
          }

          // Atualiza contagem na chapa
          db.query("UPDATE chapas SET votos = votos + 1 WHERE numero = ?", [numeroChapa], (err5) => {
            console.log("Update chapa:", err5);
            if (err5) {
              console.error("Erro ao atualizar contagem:", err5);
              return res.status(500).send("Erro ao atualizar contagem: " + err5.message);
            }
            console.log("Voto computado com sucesso!");
            res.send("Voto computado com sucesso");
          });
        });
      });
    });
  });
});

// ======================
// Endpoints administrativos
// ======================

// Listar alunos
app.get("/admin/alunos", (req, res) => {
  const sql = "SELECT id, nome, email, idade FROM alunos ORDER BY nome";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Erro ao buscar alunos");
    res.json(results);
  });
});

// Deletar aluno (e seus votos em cascade)
app.delete("/admin/alunos/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM alunos WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).send("Erro ao deletar aluno");
    res.send("Aluno deletado");
  });
});

// Listar todos os votos detalhados
app.get("/admin/votos", (req, res) => {
  const sql = `SELECT v.id, v.aluno_id, a.email, v.chapa_numero, v.created_at
               FROM votos v
               JOIN alunos a ON v.aluno_id = a.id
               ORDER BY v.created_at DESC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Erro ao buscar votos");
    res.json(results);
  });
});

// Deletar chapa (e votos da chapa)
app.delete("/admin/chapas/:numero", (req, res) => {
  const { numero } = req.params;
  db.query("DELETE FROM chapas WHERE numero = ?", [numero], (err) => {
    if (err) return res.status(500).send("Erro ao deletar chapa");
    // votos com foreign key ON DELETE CASCADE serão removidos
    res.send("Chapa deletada");
  });
});

// Resetar votos (apaga registros e zera contagem)
app.post("/admin/reset-votos", (req, res) => {
  db.query("DELETE FROM votos", (err) => {
    if (err) return res.status(500).send("Erro ao resetar votos (limpar registros)");
    db.query("UPDATE chapas SET votos = 0", (err2) => {
      if (err2) return res.status(500).send("Erro ao resetar contagem nas chapas");
      res.send("Votos resetados com sucesso");
    });
  });
});

app.get("/resultados", (req, res) => {
  const sql = "SELECT numero, lider, vice, sala, votos FROM chapas ORDER BY votos DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Erro ao buscar resultados");
    res.json(results);
  });
});