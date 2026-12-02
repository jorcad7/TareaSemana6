<?php
$conexion = mysqli_connect("localhost", "root", "", "gestion_usuarios", 3306);
if (!$conexion) {
    die("No se pudo conectar a la base de datos: " . mysqli_connect_error());
} else {
    echo "Conexión exitosa a la base de datos.";
}

?>