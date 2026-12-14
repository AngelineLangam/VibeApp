<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/user/avatar', [AuthController::class, 'updateAvatar']);

    Route::get('/post', [PostController::class, 'getAllPost']);
    Route::get('/post/{id}', [PostController::class, 'getPost']);
    Route::post('/post', [PostController::class, 'createPost']);
    Route::match(['put', 'post'], '/post/{id}', [PostController::class, 'updatePost']);
    Route::delete('/post/{id}', [PostController::class, 'deletePost']);
});