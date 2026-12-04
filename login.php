
<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/Api/autenticacao.php';

if (estaLogado()) {
    header('Location: index.php');
    exit;
}
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NOVA OS | Login</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: Arial, sans-serif;
            background: #202938;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }

        .login-card {
            background: white;
            padding: 40px;
            border-radius: 15px;
            width: 400px;
            max-width: 90%;
            box-shadow: 0 10px 40px #0003;
        }

        h1 {
            text-align: center;
            color: #202938;
        }

        p {
            text-align: center;
            color: #748094;
            font-size: 14px;
        }

        label {
            display: block;
            margin-top: 20px;
            margin-bottom: 8px;
            font-weight: bold;
            font-size: 14px;
        }

        input {
            width: 100%;
            padding: 13px;
            border: 1px solid #d8dee7;
            border-radius: 7px;
            font-size: 14px;
        }

        button {
            width: 100%;
            margin-top: 25px;
            padding: 14px;
            background: #315f8b;
            color: white;
            border: none;
            border-radius: 7px;
            font-weight: bold;
            cursor: pointer;
        }

        button:hover {
            background: #274e73;
        }

        .erro {
            color: #bd2d24;
        }
    </style>
</head>

<body>

    <div class="login-card">

        <h1>NOVA OS</h1>

        <p>Sistema de gerenciamento de estoque</p>

        <form action="Api/login.php" method="POST">

            <label for="usuario">Usuário</label>

            <input type="text"
                   id="usuario"
                   name="usuario"
                   placeholder="Digite seu usuário"
                   autocomplete="username"
                   required>

            <label for="senha">Senha</label>

            <input type="password"
                   id="senha"
                   name="senha"
                   placeholder="Digite sua senha"
                   autocomplete="current-password"
                   required>

            <button type="submit">Entrar no sistema</button>

            <?php if (isset($_GET['erro'])): ?>
                <p class="erro">Usuário ou senha inválidos.</p>
            <?php endif; ?>

        </form>

        <p>Acesso restrito</p>

    </div>

</body>
</html>
