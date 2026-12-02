<?php

include("connect.php");

if(isset($_POST['registro'])) {

    if(strlen($_POST['nombre']) >= 1 && strlen($_POST['apellido']) >= 1 && 
    isset($_POST['genero']) && strlen($_POST['email']) >= 1 && strlen($_POST
    ['password']) >= 1 && strlen($_POST['telefono']) >= 1 ) {
        
                $nombre = trim($_POST['nombre']);
                $apellido = trim($_POST['apellido']);
                $genero = $_POST['genero'];
                $email = trim($_POST['email']);
                $password = trim($_POST['password']);
                $telefono = trim($_POST['telefono']);

                $password_segura = password_hash($password, PASSWORD_DEFAULT);
                $consulta = "INSERT INTO registro(nombre, apellido, genero, email, contrasenia, telefono)
                VALUES (?,?,?,?,?,?)";
                $stmt = $conexion->prepare($consulta);
                $stmt->bind_param("ssssss", $nombre, $apellido, $genero, $email, $password_segura, $telefono);
                    if($stmt->execute()) {
                        ?>
                            <script>
                                alert("Usuario registrado exitosamente.");
                                window.location = "index.php";
                            </script>
                        <?php
                    } else {
                        ?>
                            <script>
                                alert("Error al registrar el usuario. Por favor, inténtelo de nuevo.");
                                window.history.back();
                            </script>
                        <?php
                    }

                    $stmt->close();

            }else {

                ?>
                    <script>
                        alert("Por favor complete todos los campos.");
                        window.history.back();
                    </script>
                <?php

            }
}

?>





