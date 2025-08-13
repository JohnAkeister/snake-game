import React, { useEffect, useRef, useState } from "react";
import { Dimensions, PanResponder, StyleSheet, Text, View } from "react-native";
export const options = { title: "Classic Mode" };
const BOARD_SIZE = 15;
const MAX_BOARD_WIDTH = 500;
const isWeb = typeof window !== 'undefined' && typeof document !== 'undefined';
const CELL_SIZE = isWeb
  ? Math.floor(Math.min(window.innerWidth, MAX_BOARD_WIDTH) / BOARD_SIZE)
  : Math.floor(Dimensions.get("window").width / BOARD_SIZE);
type Coord = { x: number; y: number };
const INIT_SNAKE: Coord[] = [
  { x: Math.floor((BOARD_SIZE - 1) / 2), y: Math.floor((BOARD_SIZE - 1) / 2) },
];
const INIT_DIRECTION: Coord = { x: 1, y: 0 };
function getRandomApple(snake: Coord[]): Coord {
  let apple: Coord;
  const snakeSet = new Set(snake.map(s => `${s.x},${s.y}`));
  let tries = 0;
  do {
    apple = {
      x: Math.floor(Math.random() * BOARD_SIZE),
      y: Math.floor(Math.random() * BOARD_SIZE),
    };
    tries++;
    if (tries > 100) break;
  } while (snakeSet.has(`${apple.x},${apple.y}`));
  return apple;
}
export default function Game() {
  const [snake, setSnake] = useState<Coord[]>([ { x: Math.floor((BOARD_SIZE - 1) / 2), y: Math.floor((BOARD_SIZE - 1) / 2) } ]);
  const [direction, setDirection] = useState<Coord>({ x: 1, y: 0 });
  const [apple, setApple] = useState<Coord>(getRandomApple([ { x: Math.floor((BOARD_SIZE - 1) / 2), y: Math.floor((BOARD_SIZE - 1) / 2) } ]));
  const [gameOver, setGameOver] = useState(false);
  const moveRef = useRef(direction);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => { moveRef.current = direction; }, [direction]);
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (gameOver) return;
    intervalRef.current = setInterval(() => {
      setSnake((prevSnake) => {
        const newHead = {
          x: prevSnake[0].x + moveRef.current.x,
          y: prevSnake[0].y + moveRef.current.y,
        };
        let willGrow = newHead.x === apple.x && newHead.y === apple.y;
        let bodyToCheck = willGrow ? prevSnake : prevSnake.slice(0, -1);
        if (
          newHead.x < 0 ||
          newHead.x >= BOARD_SIZE ||
          newHead.y < 0 ||
          newHead.y >= BOARD_SIZE ||
          bodyToCheck.some((s: Coord) => s.x === newHead.x && s.y === newHead.y)
        ) {
          setGameOver(true);
          return prevSnake;
        }
        let newSnake = [newHead, ...prevSnake];
        if (willGrow) {
          setApple(getRandomApple(newSnake));
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, 120);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [apple, gameOver]);
  // Gesture handling
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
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
    <View style={styles.container} {...panResponder.panHandlers}>
      <Text style={styles.title}>Snake Game</Text>
      <View style={[styles.board, { alignSelf: 'center' }]}> 
        {Array.from({ length: BOARD_SIZE }).map((_, y) => (
          <View key={`row-${y}`} style={{ flexDirection: 'row' }}>
            {Array.from({ length: BOARD_SIZE }).map((_, x) => {
              const isSnake = snake.some((s: Coord) => s.x === x && s.y === y);
              const isHead = snake[0].x === x && snake[0].y === y;
              const isApple = apple.x === x && apple.y === y;
              let cellStyle = {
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
                  {isSnake && (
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
                  )}
                  {isApple && (
                    <Text style={{ fontSize: CELL_SIZE * 0.8, textAlign: 'center' }}>🍎</Text>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <Text style={styles.score}>Score: {snake.length - INIT_SNAKE.length}</Text>
      {gameOver && (
        <View style={{ alignItems: 'center', marginTop: 10 }}>
          <Text style={styles.gameOver}>Game Over</Text>
          <View style={{
            backgroundColor: '#388e3c',
            borderRadius: 8,
            paddingVertical: 12,
            paddingHorizontal: 32,
            marginTop: 10,
          }}>
            <Text
              style={{
                color: '#fff',
                fontSize: 20,
                fontWeight: 'bold',
                textAlign: 'center',
              }}
              onPress={() => window.location.replace("/menu")}
            >
              Back to Menu
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
  },
  board: {
    width: Math.min(CELL_SIZE * BOARD_SIZE, MAX_BOARD_WIDTH),
    height: CELL_SIZE * BOARD_SIZE,
    flexDirection: "column",
    backgroundColor: "#eee",
    borderRadius: 12,
    borderWidth: 8,
    borderColor: "#388e3c",
    alignSelf: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
    overflow: 'hidden',
    maxWidth: MAX_BOARD_WIDTH,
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
});
