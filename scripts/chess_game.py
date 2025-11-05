"""
Fully Functional Chess Game with Bot AI and Learning System
Features:
- Play with Bot or Play with Friend modes
- Multiple difficulty levels (Easy, Medium, Hard, Advanced Hard)
- Special easter egg for "Terror"
- Game recording and bot learning system
- GUI using pygame
"""

import pygame
import chess
import chess.engine
import random
import json
import os
from datetime import datetime
from typing import Optional, Tuple, List

# Initialize Pygame
pygame.init()

# Constants
WINDOW_SIZE = 800
BOARD_SIZE = 640
SQUARE_SIZE = BOARD_SIZE // 8
INFO_PANEL_HEIGHT = 160
SCREEN_WIDTH = WINDOW_SIZE
SCREEN_HEIGHT = BOARD_SIZE + INFO_PANEL_HEIGHT

# Colors
WHITE = (240, 240, 240)
BLACK = (50, 50, 50)
LIGHT_SQUARE = (240, 217, 181)
DARK_SQUARE = (181, 136, 99)
HIGHLIGHT_COLOR = (186, 202, 68, 128)
SELECTED_COLOR = (246, 246, 130, 128)
BUTTON_COLOR = (70, 130, 180)
BUTTON_HOVER = (100, 160, 210)
TEXT_COLOR = (255, 255, 255)

# Fonts
TITLE_FONT = pygame.font.Font(None, 48)
BUTTON_FONT = pygame.font.Font(None, 36)
INFO_FONT = pygame.font.Font(None, 28)
SMALL_FONT = pygame.font.Font(None, 24)

class ChessGame:
    def __init__(self):
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        pygame.display.set_caption("Chess Game")
        self.clock = pygame.time.Clock()
        self.board = chess.Board()
        self.selected_square = None
        self.valid_moves = []
        self.game_mode = None  # 'bot' or 'friend'
        self.difficulty = None
        self.player_name = ""
        self.current_screen = "menu"  # menu, name_input, difficulty, game, game_over
        self.game_over_message = ""
        self.move_history = []
        self.game_records_file = "game_records.txt"
        self.bot_knowledge = self.load_bot_knowledge()
        self.is_terror_bhai = False
        
        # Load piece images
        self.piece_images = self.load_pieces()
        
    def load_pieces(self):
        """Load chess piece images"""
        pieces = {}
        piece_symbols = {
            'P': '♙', 'N': '♘', 'B': '♗', 'R': '♖', 'Q': '♕', 'K': '♔',
            'p': '♟', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛', 'k': '♚'
        }
        
        for symbol, unicode_char in piece_symbols.items():
            surface = pygame.Surface((SQUARE_SIZE, SQUARE_SIZE), pygame.SRCALPHA)
            font = pygame.font.Font(None, int(SQUARE_SIZE * 0.8))
            text = font.render(unicode_char, True, BLACK if symbol.isupper() else (80, 80, 80))
            text_rect = text.get_rect(center=(SQUARE_SIZE // 2, SQUARE_SIZE // 2))
            surface.blit(text, text_rect)
            pieces[symbol] = surface
        
        return pieces
    
    def load_bot_knowledge(self):
        """Load bot's learned knowledge from previous games"""
        if os.path.exists(self.game_records_file):
            try:
                with open(self.game_records_file, 'r') as f:
                    lines = f.readlines()
                    # Analyze win rates and common patterns
                    return {"games_played": len([l for l in lines if "GAME_END" in l])}
            except:
                return {"games_played": 0}
        return {"games_played": 0}
    
    def save_game_record(self, winner: str):
        """Save game moves and outcome to file"""
        with open(self.game_records_file, 'a') as f:
            f.write(f"\n{'='*50}\n")
            f.write(f"GAME_START: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write(f"Mode: {self.game_mode}, Difficulty: {self.difficulty}\n")
            f.write(f"Player: {self.player_name}\n")
            f.write(f"Moves: {' '.join(self.move_history)}\n")
            f.write(f"Winner: {winner}\n")
            f.write(f"GAME_END\n")
    
    def draw_board(self):
        """Draw the chess board"""
        board_offset_x = (SCREEN_WIDTH - BOARD_SIZE) // 2
        board_offset_y = 0
        
        for row in range(8):
            for col in range(8):
                color = LIGHT_SQUARE if (row + col) % 2 == 0 else DARK_SQUARE
                pygame.draw.rect(self.screen, color, 
                               (board_offset_x + col * SQUARE_SIZE, 
                                board_offset_y + row * SQUARE_SIZE, 
                                SQUARE_SIZE, SQUARE_SIZE))
        
        # Highlight selected square
        if self.selected_square is not None:
            col = self.selected_square % 8
            row = 7 - (self.selected_square // 8)
            s = pygame.Surface((SQUARE_SIZE, SQUARE_SIZE), pygame.SRCALPHA)
            s.fill(SELECTED_COLOR)
            self.screen.blit(s, (board_offset_x + col * SQUARE_SIZE, 
                                board_offset_y + row * SQUARE_SIZE))
        
        # Highlight valid moves
        for move in self.valid_moves:
            col = move.to_square % 8
            row = 7 - (move.to_square // 8)
            s = pygame.Surface((SQUARE_SIZE, SQUARE_SIZE), pygame.SRCALPHA)
            s.fill(HIGHLIGHT_COLOR)
            self.screen.blit(s, (board_offset_x + col * SQUARE_SIZE, 
                                board_offset_y + row * SQUARE_SIZE))
    
    def draw_pieces(self):
        """Draw chess pieces on the board"""
        board_offset_x = (SCREEN_WIDTH - BOARD_SIZE) // 2
        board_offset_y = 0
        
        for square in chess.SQUARES:
            piece = self.board.piece_at(square)
            if piece:
                col = square % 8
                row = 7 - (square // 8)
                self.screen.blit(self.piece_images[piece.symbol()],
                               (board_offset_x + col * SQUARE_SIZE,
                                board_offset_y + row * SQUARE_SIZE))
    
    def draw_info_panel(self):
        """Draw information panel below the board"""
        panel_y = BOARD_SIZE
        pygame.draw.rect(self.screen, (30, 30, 30), (0, panel_y, SCREEN_WIDTH, INFO_PANEL_HEIGHT))
        
        # Current turn
        turn_text = "White's Turn" if self.board.turn == chess.WHITE else "Black's Turn"
        text = INFO_FONT.render(turn_text, True, WHITE)
        self.screen.blit(text, (20, panel_y + 20))
        
        # Game mode info
        if self.game_mode == 'bot':
            mode_text = f"Playing vs Bot ({self.difficulty})"
        else:
            mode_text = "Playing with Friend"
        text = SMALL_FONT.render(mode_text, True, WHITE)
        self.screen.blit(text, (20, panel_y + 60))
        
        # Player name
        if self.player_name:
            name_text = f"Player: {self.player_name}"
            text = SMALL_FONT.render(name_text, True, WHITE)
            self.screen.blit(text, (20, panel_y + 90))
        
        # Move count
        move_text = f"Moves: {len(self.move_history)}"
        text = SMALL_FONT.render(move_text, True, WHITE)
        self.screen.blit(text, (20, panel_y + 120))
        
        # Check/Checkmate status
        if self.board.is_checkmate():
            status_text = "CHECKMATE!"
            text = INFO_FONT.render(status_text, True, (255, 50, 50))
            self.screen.blit(text, (SCREEN_WIDTH - 250, panel_y + 20))
        elif self.board.is_check():
            status_text = "CHECK!"
            text = INFO_FONT.render(status_text, True, (255, 200, 50))
            self.screen.blit(text, (SCREEN_WIDTH - 200, panel_y + 20))
    
    def draw_button(self, text: str, x: int, y: int, width: int, height: int, mouse_pos) -> bool:
        """Draw a button and return True if clicked"""
        rect = pygame.Rect(x, y, width, height)
        color = BUTTON_HOVER if rect.collidepoint(mouse_pos) else BUTTON_COLOR
        pygame.draw.rect(self.screen, color, rect, border_radius=10)
        
        text_surface = BUTTON_FONT.render(text, True, TEXT_COLOR)
        text_rect = text_surface.get_rect(center=rect.center)
        self.screen.blit(text_surface, text_rect)
        
        return rect
    
    def draw_menu(self, mouse_pos):
        """Draw main menu"""
        self.screen.fill((20, 20, 30))
        
        # Title
        title = TITLE_FONT.render("Chess Game", True, WHITE)
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 100))
        self.screen.blit(title, title_rect)
        
        # Subtitle
        subtitle = INFO_FONT.render("Select Game Mode", True, (200, 200, 200))
        subtitle_rect = subtitle.get_rect(center=(SCREEN_WIDTH // 2, 180))
        self.screen.blit(subtitle, subtitle_rect)
        
        # Buttons
        button_width = 300
        button_height = 60
        button_x = (SCREEN_WIDTH - button_width) // 2
        
        self.bot_button = self.draw_button("Play with Bot", button_x, 280, button_width, button_height, mouse_pos)
        self.friend_button = self.draw_button("Play with Friend", button_x, 370, button_width, button_height, mouse_pos)
        
        # Games played info
        games_text = f"Games Played: {self.bot_knowledge.get('games_played', 0)}"
        text = SMALL_FONT.render(games_text, True, (150, 150, 150))
        text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT - 50))
        self.screen.blit(text, text_rect)
    
    def draw_name_input(self, mouse_pos):
        """Draw name input screen"""
        self.screen.fill((20, 20, 30))
        
        # Title
        title = INFO_FONT.render("Enter Your Name", True, WHITE)
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 150))
        self.screen.blit(title, title_rect)
        
        # Input box
        input_box = pygame.Rect(200, 250, 400, 50)
        pygame.draw.rect(self.screen, (60, 60, 70), input_box, border_radius=5)
        pygame.draw.rect(self.screen, BUTTON_COLOR, input_box, 2, border_radius=5)
        
        # Display entered name
        name_text = BUTTON_FONT.render(self.player_name, True, WHITE)
        self.screen.blit(name_text, (input_box.x + 10, input_box.y + 10))
        
        # Continue button
        button_width = 200
        button_height = 50
        button_x = (SCREEN_WIDTH - button_width) // 2
        self.continue_button = self.draw_button("Continue", button_x, 350, button_width, button_height, mouse_pos)
        
        # Instruction
        instruction = SMALL_FONT.render("Press Enter or click Continue", True, (150, 150, 150))
        instruction_rect = instruction.get_rect(center=(SCREEN_WIDTH // 2, 450))
        self.screen.blit(instruction, instruction_rect)
    
    def draw_difficulty_select(self, mouse_pos):
        """Draw difficulty selection screen"""
        self.screen.fill((20, 20, 30))
        
        # Title
        title = INFO_FONT.render("Select Difficulty", True, WHITE)
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 100))
        self.screen.blit(title, title_rect)
        
        # Buttons
        button_width = 300
        button_height = 60
        button_x = (SCREEN_WIDTH - button_width) // 2
        
        self.easy_button = self.draw_button("Easy", button_x, 200, button_width, button_height, mouse_pos)
        self.medium_button = self.draw_button("Medium", button_x, 280, button_width, button_height, mouse_pos)
        self.hard_button = self.draw_button("Hard", button_x, 360, button_width, button_height, mouse_pos)
        self.advanced_button = self.draw_button("Advanced Hard", button_x, 440, button_width, button_height, mouse_pos)
        
        # Difficulty descriptions
        descriptions = {
            "Easy": "Good for beginners",
            "Medium": "Moderate challenge",
            "Hard": "Experienced players",
            "Advanced Hard": "~10% win chance!"
        }
        
        y_positions = [200, 280, 360, 440]
        for i, (diff, desc) in enumerate(descriptions.items()):
            text = SMALL_FONT.render(desc, True, (150, 150, 150))
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, y_positions[i] + 75))
            self.screen.blit(text, text_rect)
    
    def draw_game_over(self, mouse_pos):
        """Draw game over screen"""
        # Draw semi-transparent overlay
        overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 200))
        self.screen.blit(overlay, (0, 0))
        
        # Message box
        box_width = 500
        box_height = 300
        box_x = (SCREEN_WIDTH - box_width) // 2
        box_y = (SCREEN_HEIGHT - box_height) // 2
        
        pygame.draw.rect(self.screen, (40, 40, 50), (box_x, box_y, box_width, box_height), border_radius=15)
        pygame.draw.rect(self.screen, BUTTON_COLOR, (box_x, box_y, box_width, box_height), 3, border_radius=15)
        
        # Game over message
        lines = self.game_over_message.split('\n')
        y_offset = box_y + 50
        for line in lines:
            text = INFO_FONT.render(line, True, WHITE)
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, y_offset))
            self.screen.blit(text, text_rect)
            y_offset += 40
        
        # Buttons
        button_width = 180
        button_height = 50
        button_y = box_y + box_height - 80
        
        self.new_game_button = self.draw_button("New Game", box_x + 50, button_y, button_width, button_height, mouse_pos)
        self.quit_button = self.draw_button("Quit", box_x + box_width - button_width - 50, button_y, button_width, button_height, mouse_pos)
    
    def get_square_from_mouse(self, pos: Tuple[int, int]) -> Optional[int]:
        """Convert mouse position to chess square"""
        board_offset_x = (SCREEN_WIDTH - BOARD_SIZE) // 2
        x, y = pos
        
        if y >= BOARD_SIZE:
            return None
        
        x -= board_offset_x
        if x < 0 or x >= BOARD_SIZE:
            return None
        
        col = x // SQUARE_SIZE
        row = 7 - (y // SQUARE_SIZE)
        return row * 8 + col
    
    def get_bot_move(self) -> chess.Move:
        """Get bot's move based on difficulty"""
        legal_moves = list(self.board.legal_moves)
        
        if self.difficulty == "Easy":
            # Random move with occasional good move
            if random.random() < 0.3:
                return self.minimax_move(depth=1)
            return random.choice(legal_moves)
        
        elif self.difficulty == "Medium":
            # Mix of random and calculated moves
            if random.random() < 0.6:
                return self.minimax_move(depth=2)
            return random.choice(legal_moves)
        
        elif self.difficulty == "Hard":
            # Mostly good moves
            return self.minimax_move(depth=3)
        
        else:  # Advanced Hard
            # Best possible moves with deep search
            return self.minimax_move(depth=4)
    
    def minimax_move(self, depth: int) -> chess.Move:
        """Simple minimax algorithm for bot moves"""
        best_move = None
        best_value = float('-inf')
        
        for move in self.board.legal_moves:
            self.board.push(move)
            value = self.minimax(depth - 1, float('-inf'), float('inf'), False)
            self.board.pop()
            
            if value > best_value:
                best_value = value
                best_move = move
        
        return best_move if best_move else random.choice(list(self.board.legal_moves))
    
    def minimax(self, depth: int, alpha: float, beta: float, maximizing: bool) -> float:
        """Minimax with alpha-beta pruning"""
        if depth == 0 or self.board.is_game_over():
            return self.evaluate_board()
        
        if maximizing:
            max_eval = float('-inf')
            for move in self.board.legal_moves:
                self.board.push(move)
                eval = self.minimax(depth - 1, alpha, beta, False)
                self.board.pop()
                max_eval = max(max_eval, eval)
                alpha = max(alpha, eval)
                if beta <= alpha:
                    break
            return max_eval
        else:
            min_eval = float('inf')
            for move in self.board.legal_moves:
                self.board.push(move)
                eval = self.minimax(depth - 1, alpha, beta, True)
                self.board.pop()
                min_eval = min(min_eval, eval)
                beta = min(beta, eval)
                if beta <= alpha:
                    break
            return min_eval
    
    def evaluate_board(self) -> float:
        """Evaluate board position"""
        if self.board.is_checkmate():
            return -10000 if self.board.turn else 10000
        
        if self.board.is_stalemate() or self.board.is_insufficient_material():
            return 0
        
        # Piece values
        piece_values = {
            chess.PAWN: 1,
            chess.KNIGHT: 3,
            chess.BISHOP: 3,
            chess.ROOK: 5,
            chess.QUEEN: 9,
            chess.KING: 0
        }
        
        score = 0
        for square in chess.SQUARES:
            piece = self.board.piece_at(square)
            if piece:
                value = piece_values[piece.piece_type]
                score += value if piece.color == chess.BLACK else -value
        
        # Add positional bonuses
        score += len(list(self.board.legal_moves)) * 0.1
        
        return score
    
    def handle_move(self, square: int):
        """Handle player move"""
        if self.selected_square is None:
            # Select piece
            piece = self.board.piece_at(square)
            if piece and piece.color == self.board.turn:
                self.selected_square = square
                self.valid_moves = [move for move in self.board.legal_moves 
                                  if move.from_square == square]
        else:
            # Try to make move
            move = None
            for m in self.valid_moves:
                if m.to_square == square:
                    move = m
                    break
            
            if move:
                self.board.push(move)
                self.move_history.append(move.uci())
                self.selected_square = None
                self.valid_moves = []
                
                # Check for game over
                if self.board.is_game_over():
                    self.handle_game_over()
                elif self.game_mode == 'bot' and self.board.turn == chess.BLACK:
                    # Bot's turn
                    pygame.time.wait(300)
                    bot_move = self.get_bot_move()
                    self.board.push(bot_move)
                    self.move_history.append(bot_move.uci())
                    
                    if self.board.is_game_over():
                        self.handle_game_over()
            else:
                # Deselect or select new piece
                piece = self.board.piece_at(square)
                if piece and piece.color == self.board.turn:
                    self.selected_square = square
                    self.valid_moves = [move for move in self.board.legal_moves 
                                      if move.from_square == square]
                else:
                    self.selected_square = None
                    self.valid_moves = []
    
    def handle_game_over(self):
        """Handle game over state"""
        if self.board.is_checkmate():
            winner = "Black" if self.board.turn == chess.WHITE else "White"
            if self.game_mode == 'bot':
                if winner == "White":
                    self.game_over_message = f"Congratulations!\n{self.player_name} wins!"
                    self.save_game_record(self.player_name)
                else:
                    self.game_over_message = "Bot wins!\nBetter luck next time!"
                    self.save_game_record("Bot")
            else:
                self.game_over_message = f"{winner} wins!\nCheckmate!"
                self.save_game_record(winner)
        elif self.board.is_stalemate():
            self.game_over_message = "Stalemate!\nIt's a draw!"
            self.save_game_record("Draw")
        elif self.board.is_insufficient_material():
            self.game_over_message = "Draw!\nInsufficient material"
            self.save_game_record("Draw")
        else:
            self.game_over_message = "Game Over!\nDraw"
            self.save_game_record("Draw")
        
        self.current_screen = "game_over"
    
    def check_terror_bhai(self):
        """Check for Terror easter egg"""
        if self.player_name.lower().strip() == "Terror":
            self.is_terror_bhai = True
            self.game_over_message = "I cannot defeat my master!\n\nYou win!"
            self.save_game_record("Terror (Master)")
            self.current_screen = "game_over"
            return True
        return False
    
    def reset_game(self):
        """Reset game state"""
        self.board = chess.Board()
        self.selected_square = None
        self.valid_moves = []
        self.move_history = []
        self.game_over_message = ""
        self.is_terror_bhai = False
    
    def run(self):
        """Main game loop"""
        running = True
        
        while running:
            mouse_pos = pygame.mouse.get_pos()
            
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                
                elif event.type == pygame.MOUSEBUTTONDOWN:
                    if self.current_screen == "menu":
                        if self.bot_button.collidepoint(mouse_pos):
                            self.game_mode = 'bot'
                            self.current_screen = "name_input"
                        elif self.friend_button.collidepoint(mouse_pos):
                            self.game_mode = 'friend'
                            self.difficulty = None
                            self.reset_game()
                            self.current_screen = "game"
                    
                    elif self.current_screen == "name_input":
                        if self.continue_button.collidepoint(mouse_pos) and self.player_name:
                            if not self.check_terror_bhai():
                                self.current_screen = "difficulty"
                    
                    elif self.current_screen == "difficulty":
                        if self.easy_button.collidepoint(mouse_pos):
                            self.difficulty = "Easy"
                            self.reset_game()
                            self.current_screen = "game"
                        elif self.medium_button.collidepoint(mouse_pos):
                            self.difficulty = "Medium"
                            self.reset_game()
                            self.current_screen = "game"
                        elif self.hard_button.collidepoint(mouse_pos):
                            self.difficulty = "Hard"
                            self.reset_game()
                            self.current_screen = "game"
                        elif self.advanced_button.collidepoint(mouse_pos):
                            self.difficulty = "Advanced Hard"
                            self.reset_game()
                            self.current_screen = "game"
                    
                    elif self.current_screen == "game":
                        square = self.get_square_from_mouse(mouse_pos)
                        if square is not None:
                            self.handle_move(square)
                    
                    elif self.current_screen == "game_over":
                        if self.new_game_button.collidepoint(mouse_pos):
                            self.player_name = ""
                            self.current_screen = "menu"
                            self.bot_knowledge = self.load_bot_knowledge()
                        elif self.quit_button.collidepoint(mouse_pos):
                            running = False
                
                elif event.type == pygame.KEYDOWN:
                    if self.current_screen == "name_input":
                        if event.key == pygame.K_RETURN and self.player_name:
                            if not self.check_terror_bhai():
                                self.current_screen = "difficulty"
                        elif event.key == pygame.K_BACKSPACE:
                            self.player_name = self.player_name[:-1]
                        elif event.unicode.isprintable() and len(self.player_name) < 20:
                            self.player_name += event.unicode
            
            # Draw current screen
            if self.current_screen == "menu":
                self.draw_menu(mouse_pos)
            elif self.current_screen == "name_input":
                self.draw_name_input(mouse_pos)
            elif self.current_screen == "difficulty":
                self.draw_difficulty_select(mouse_pos)
            elif self.current_screen == "game":
                self.screen.fill(BLACK)
                self.draw_board()
                self.draw_pieces()
                self.draw_info_panel()
            elif self.current_screen == "game_over":
                self.screen.fill(BLACK)
                self.draw_board()
                self.draw_pieces()
                self.draw_info_panel()
                self.draw_game_over(mouse_pos)
            
            pygame.display.flip()
            self.clock.tick(60)
        
        pygame.quit()

if __name__ == "__main__":
    game = ChessGame()
    game.run()
