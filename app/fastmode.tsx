// Expo Router navigation bar title
export const options = { title: 'Fast Mode' };
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, PanResponder, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Coord = { x: number; y: number };
const BOARD_SIZE = 15;
const CELL_SIZE = Math.floor(Dimensions.get("window").width / BOARD_SIZE);
const INIT_SNAKE: Coord[] = [
  { x: 7, y: 7 },
  { x: 6, y: 7 },
  { x: 5, y: 7 },
];
const INIT_DIRECTION: Coord = { x: 1, y: 0 };

function getRandomApple(snake: Coord[], apples: Coord[] = []): Coord {
  let newApple: Coord;
  do {
    newApple = {
      x: Math.floor(Math.random() * BOARD_SIZE),
      y: Math.floor(Math.random() * BOARD_SIZE),
    };
  } while (
    snake.some(s => s.x === newApple.x && s.y === newApple.y) ||
    apples.some(a => a.x === newApple.x && a.y === newApple.y)
  );
  return newApple;
}

type FastModeProps = { onReturnToMenu: () => void };
export default function FastMode({ onReturnToMenu }: FastModeProps) {
  const [snake, setSnake] = useState<Coord[]>([...INIT_SNAKE]);
  const [direction, setDirection] = useState<Coord>({ ...INIT_DIRECTION });
  const [apples, setApples] = useState<Coord[]>([
    getRandomApple([...INIT_SNAKE]),
    getRandomApple([...INIT_SNAKE]),
  ]);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const moveRef = useRef(direction);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    moveRef.current = direction;
  }, [direction]);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setSnake(prevSnake => {
        const newHead: Coord = {
          x: prevSnake[0].x + moveRef.current.x,
          y: prevSnake[0].y + moveRef.current.y,
        };
        const willGrow = apples.some(a => a.x === newHead.x && a.y === newHead.y);
        const bodyToCheck = willGrow ? prevSnake : prevSnake.slice(0, -1);
        if (
          newHead.x < 0 ||
          newHead.x >= BOARD_SIZE ||
          newHead.y < 0 ||
          newHead.y >= BOARD_SIZE ||
          bodyToCheck.some(s => s.x === newHead.x && s.y === newHead.y)
        ) {
          setGameOver(true);
          return prevSnake;
        }
        let newSnake = [newHead, ...prevSnake];
        let newApples = apples;
        if (willGrow) {
          newApples = apples.filter(a => !(a.x === newHead.x && a.y === newHead.y));
          while (newApples.length < 2) {
            newApples.push(getRandomApple(newSnake, newApples));
          }
          setApples(newApples);
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, 70);
    return () => clearInterval(interval);
  }, [apples, gameOver]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (e, gestureState) => {
        swipeStart.current = { x: gestureState.x0, y: gestureState.y0 };
      },
      onPanResponderRelease: (e, gestureState) => {
        if (gameOver || !swipeStart.current) return;
        const dx = gestureState.moveX - swipeStart.current.x;
        const dy = gestureState.moveY - swipeStart.current.y;
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx > 30 && direction.x !== -1) setDirection({ x: 1, y: 0 });
          else if (dx < -30 && direction.x !== 1) setDirection({ x: -1, y: 0 });
        } else {
          if (dy > 30 && direction.y !== -1) setDirection({ x: 0, y: 1 });
          else if (dy < -30 && direction.y !== 1) setDirection({ x: 0, y: -1 });
        }
        swipeStart.current = null;
      },
      onPanResponderTerminate: () => {
        swipeStart.current = null;
      },
    })
  ).current;

  return (
    <SafeAreaView style={styles.safeContainer}>
      <View style={styles.container} {...panResponder.panHandlers}>
        <Text style={styles.title}>Fast Mode</Text>
        <View style={styles.board}>
          {Array.from({ length: BOARD_SIZE }).map((_, y) => (
            <View key={`row-${y}`} style={{ flexDirection: 'row' }}>
              {Array.from({ length: BOARD_SIZE }).map((_, x) => {
                const isSnake = snake.some(s => s.x === x && s.y === y);
                const isHead = snake[0].x === x && snake[0].y === y;
                const isApple = apples.some(a => a.x === x && a.y === y);
                const cellStyle = {
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  justifyContent: 'center' as const,
                  alignItems: 'center' as const,
                  backgroundColor: '#f5f5f5',
                  borderWidth: 0.5,
                  borderColor: '#ddd',
                };
                return (
                  <View key={`${x},${y}`} style={cellStyle}>
                    {isSnake ? (
                      <View
                        style={{
                          width: CELL_SIZE * 0.8,
                          height: CELL_SIZE * 0.8,
                          borderRadius: CELL_SIZE * 0.4,
                          backgroundColor: isHead ? '#388e3c' : '#66bb6a',
                          borderWidth: isHead ? 2 : 1,
                          borderColor: isHead ? '#1b5e20' : '#388e3c',
                        }}
                      />
                    ) : null}
                    {isApple ? (
                      <Text style={{ fontSize: CELL_SIZE * 0.8, textAlign: 'center' }}>🍎</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
        <Text style={styles.score}>Score: {snake.length - INIT_SNAKE.length}</Text>
        {gameOver ? <Text style={styles.gameOver}>Game Over</Text> : null}
        <View style={styles.menuButton}>
          <Text style={styles.menuButtonText} onPress={onReturnToMenu}>
            Return to Menu
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 0,
    textAlign: 'center',
  },
  safeContainer: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    width: '100%',
  },
  board: {
    width: CELL_SIZE * BOARD_SIZE,
    height: CELL_SIZE * BOARD_SIZE,
    flexDirection: "column" as const,
    backgroundColor: "#eee",
    borderRadius: 12,
    borderWidth: 8,
    borderColor: "#388e3c",
    alignSelf: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  score: {
    fontSize: 18,
    marginTop: 12,
  },
  gameOver: {
    fontSize: 22,
    color: "#e53935",
    marginTop: 10,
    fontWeight: "bold",
  },
  menuButton: {
    backgroundColor: '#388e3c',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginTop: 20,
  },
  menuButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center' as const,
  },
});

// Expo Router: set native header title

