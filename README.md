🗳️ Sistema de Votação Acadêmica
Projeto desenvolvido como parte da disciplina de Ensino Técnico de Informática, sob orientação do Prof. Aldyr. O sistema visa digitalizar e dar transparência ao processo de votação escolar.

👥 Equipe de Desenvolvimento
Natasha

Miguel Tomaz

Dyego

Leonardo

📖 1. Introdução
Este projeto é um sistema de votação digital escolar focado em transparência, velocidade e segurança. A aplicação foi projetada para impedir a duplicidade de votos, garantindo que o processo democrático acadêmico seja íntegro e auditável.

🛠️ Tecnologias Utilizadas
Frontend: HTML5, CSS3 e JavaScript.

Backend: Node.js (Runtime).

Banco de Dados: MySQL (Relacional).

Versionamento: Git & GitHub.

🗄️ Modelagem do Banco de Dados
📑 Modelo Entidade-Relacionamento (MER)
O sistema baseia-se em três entidades principais que garantem a integridade do pleito:

ALUNO (Eleitor): Identificado por ID, Nome, Idade e Email (único).

CHAPA (Candidatos): Representa as opções de voto, contendo Número da Urna, Líder, Vice, Sala e o contador de votos.

VOTO (Registro): O elo entre o aluno e a chapa, contendo ID e Timestamp (created_at).

🔗 Relacionamentos e Cardinalidade
ALUNO registra VOTO (1:1): Cada aluno pode registrar apenas um voto.

CHAPA recebe VOTO (1:N): Uma chapa pode ser escolhida por múltiplos alunos.

Estrutura Lógica: > [ALUNO] -- (1,1) -- <vota> -- (1,1) -- [VOTO] -- (N,1) -- <recebe> -- [CHAPA]

⚖️ Regras de Negócio (Implementação)
Restrição de Unicidade: Através da chave estrangeira aluno_id, o banco impede tecnicamente que um aluno vote mais de uma vez.

Integridade Referencial: Uso de Foreign Keys para evitar votos em chapas inexistentes ou de alunos não cadastrados.

Efeito Cascata (ON DELETE CASCADE): Caso uma chapa ou aluno seja removido, os votos relacionados são limpos automaticamente, mantendo a saúde dos dados.

Rastreabilidade: Auditoria de data e hora em cada voto computado.

🚀 Como Executar o Projeto
Pré-requisitos
Node.js instalado.

Servidor MySQL (XAMPP, WampServer ou Docker).

Instalação e Execução
Clone o repositório:

Bash
git clone https://github.com/seu-usuario/seu-repositorio.git
Configure o banco de dados:

Crie um banco chamado escola.

Execute os scripts SQL (disponíveis na pasta /database ou no dump do projeto).

Instale as dependências:

Bash
npm install
Inicie o servidor:

Bash
node server.js
Acesse em seu navegador: http://localhost:3000

📄 Licença
Projeto para fins educacionais. Desenvolvido em 07 de Abril de 2026.